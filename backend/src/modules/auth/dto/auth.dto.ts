import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../../../generated/prisma-realtime/client.js';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsOptional() @IsString() @MaxLength(32) phone?: string;
  @IsString() @MinLength(2) @MaxLength(80) division!: string;
  @IsString() @MinLength(2) @MaxLength(100) district!: string;
  @IsString() @MinLength(2) @MaxLength(100) upazila!: string;
  @IsString() @MinLength(10) @MaxLength(72) password!: string;
  @IsOptional() @IsIn([UserRole.USER, UserRole.VOLUNTEER, UserRole.ORGANIZATION, UserRole.PAID_SERVICE]) role?: UserRole;
}

export class BootstrapAdminDto {
  @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(12) @MaxLength(72) password!: string;
}

export class LoginDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsString() @MinLength(1) @MaxLength(72) password!: string;
}

