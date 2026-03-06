import { Injectable, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { Op } from 'sequelize';
import { UsersService } from '../users/users.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { DailyLog } from '../daily-log/entities/daily-log.entity';
import { LoginDto } from './dto/login.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
        @InjectModel(RefreshToken)
        private refreshTokenModel: typeof RefreshToken,
        @InjectModel(DailyLog)
        private dailyLogModel: typeof DailyLog,
    ) {}

    async login(loginDto: LoginDto, deviceInfo?: string): Promise<AuthResponseDto> {
        // Validate credentials
        const user = await this.usersService.findByEmail(loginDto.email);
        if (!user) {
            throw new BadRequestException('Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
        if (!isPasswordValid) {
            throw new BadRequestException('Invalid email or password');
        }

        // Generate tokens
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const accessTokenExpiration = this.configService.get<string>('JWT_ACCESS_TOKEN_EXPIRATION') || '24h';
        const refreshTokenExpiration = this.configService.get<string>('JWT_REFRESH_TOKEN_EXPIRATION') || '90d';

        const accessToken = this.jwtService.sign(payload, {
            expiresIn: accessTokenExpiration as any,
        });

        const refreshToken = this.jwtService.sign(payload, {
            expiresIn: refreshTokenExpiration as any,
        });

        // Store refresh token in database
        await this.storeRefreshToken(user.id, refreshToken, deviceInfo);

        console.log(`Login successful - ${user.firstName} ${user.lastName}`);

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                phoneNumber: user.phoneNumber,
            },
        };
    }

    async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
        try {
            // Verify refresh token
            const payload = this.jwtService.verify<JwtPayload>(refreshToken);

            // Check if token exists and is not revoked
            const storedToken = await this.refreshTokenModel.findOne({
                where: { token: refreshToken, isRevoked: false },
            });

            if (!storedToken) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            // Check if token is expired
            if (new Date() > storedToken.expiresAt) {
                await storedToken.update({ isRevoked: true });
                throw new UnauthorizedException('Refresh token expired');
            }

            // Verify user still exists
            const user = await this.usersService.findOne(payload.sub);
            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            // Revoke old refresh token (rotation)
            await storedToken.update({ isRevoked: true });

            // Generate new tokens
            const newPayload: JwtPayload = {
                sub: user.id,
                email: user.email,
                role: user.role,
            };

            const newAccessToken = this.jwtService.sign(newPayload, {
                expiresIn: (this.configService.get<string>('JWT_ACCESS_TOKEN_EXPIRATION') || '24h') as any,
            });

            const newRefreshToken = this.jwtService.sign(newPayload, {
                expiresIn: (this.configService.get<string>('JWT_REFRESH_TOKEN_EXPIRATION') || '90d') as any,
            });

            // Store new refresh token
            await this.storeRefreshToken(user.id, newRefreshToken, storedToken.deviceInfo);

            return {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
            };
        } catch (error) {
            throw new UnauthorizedException('Invalid or expired refresh token');
        }
    }

    async logout(refreshToken: string): Promise<void> {
        // Decode the token to get user info
        try {
            const payload = this.jwtService.verify<JwtPayload>(refreshToken);

            // Check if SALES user has active daily allocation for today
            if (payload.role === 'SALES') {
                const today = new Date().toISOString().split('T')[0];
                const activeDailyLog = await this.dailyLogModel.findOne({
                    where: {
                        userId: payload.sub,
                        date: today,
                    },
                });

                if (activeDailyLog) {
                    throw new BadRequestException(
                        'You have an active daily allocation for today. Please end your day from the Vehicle Stock screen before logging out.'
                    );
                }
            }
        } catch (error) {
            // If it's our BadRequestException, rethrow it
            if (error instanceof BadRequestException) {
                throw error;
            }
            // Otherwise, token might be invalid but we still want to revoke it
        }

        // Revoke the specific refresh token (single device logout)
        const storedToken = await this.refreshTokenModel.findOne({
            where: { token: refreshToken },
        });

        if (storedToken) {
            await storedToken.update({ isRevoked: true });
        }
    }

    async logoutAllDevices(userId: string): Promise<void> {
        // Revoke all refresh tokens for user (all devices logout)
        await this.refreshTokenModel.update(
            { isRevoked: true },
            { where: { userId, isRevoked: false } },
        );
    }

    private async storeRefreshToken(userId: string, token: string, deviceInfo?: string): Promise<void> {
        const expiresIn = this.configService.get<string>('JWT_REFRESH_TOKEN_EXPIRATION')!;
        const expiresAt = this.calculateExpirationDate(expiresIn);

        await this.refreshTokenModel.create({
            token,
            userId,
            expiresAt,
            deviceInfo,
        } as any);
    }

    private calculateExpirationDate(expiration: string): Date {
        const match = expiration.match(/^(\d+)([dhms])$/);
        if (!match) {
            throw new Error('Invalid expiration format');
        }

        const value = parseInt(match[1]);
        const unit = match[2];

        const now = new Date();
        switch (unit) {
            case 'd':
                return new Date(now.getTime() + value * 24 * 60 * 60 * 1000);
            case 'h':
                return new Date(now.getTime() + value * 60 * 60 * 1000);
            case 'm':
                return new Date(now.getTime() + value * 60 * 1000);
            case 's':
                return new Date(now.getTime() + value * 1000);
            default:
                throw new Error('Invalid time unit');
        }
    }

    // Cleanup expired tokens (should be run periodically via cron job)
    async cleanupExpiredTokens(): Promise<void> {
        await this.refreshTokenModel.destroy({
            where: {
                expiresAt: { [Op.lt]: new Date() },
            },
        });
    }
}
