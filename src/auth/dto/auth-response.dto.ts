import { UserRole } from '../../users/entities/user.entity';

export class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        role: UserRole;
        phoneNumber: string;
    };
}
