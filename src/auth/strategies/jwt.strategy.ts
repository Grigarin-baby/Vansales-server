import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../users/users.service';

export interface JwtPayload {
    sub: string; // userId
    email: string;
    role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    private jwtSecret: string;

    constructor(
        private configService: ConfigService,
        private usersService: UsersService,
    ) {
        const secret = configService.get<string>('JWT_SECRET') || 'fallback-secret';

        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: secret,
        });

        this.jwtSecret = secret;
    }

    async validate(payload: JwtPayload) {
        console.log(`[JWT] Payload received - sub: ${payload.sub}, email: ${payload.email}, role: ${payload.role} (type: ${typeof payload.role})`);

        // Verify user still exists and is valid
        const user = await this.usersService.findOne(payload.sub);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        console.log(`[JWT] User from DB - id: ${user.id}, email: ${user.email}, role: ${user.role} (type: ${typeof user.role})`);
        console.log(`[JWT] Returning - email: ${user.email}, role: ${user.role}`);

        return {
            userId: payload.sub,
            email: user.email,
            role: user.role,
        };
    }
}
