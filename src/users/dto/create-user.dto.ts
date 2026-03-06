import { IsString, IsInt, IsEnum, IsDateString, IsEmail, IsOptional, Min, IsNotEmpty, MinLength, Matches } from 'class-validator';
import { UserSex, UserRole, UserStatus } from '../entities/user.entity';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsInt()
    @Min(0)
    age: number;

    @IsEnum(UserSex)
    sex: UserSex;

    @IsDateString()
    dob: string; // ISO Date string

    @IsEmail()
    email: string;

    @IsEnum(UserRole)
    @IsNotEmpty()
    role: UserRole;

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @IsString()
    @IsNotEmpty()
    @Matches(/^[0-9]{10}$/, { message: 'Phone number must be exactly 10 digits' })
    phoneNumber: string;

    @IsEnum(UserStatus)
    @IsOptional()
    status?: UserStatus;
}
