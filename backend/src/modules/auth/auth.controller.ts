import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { apiResponse } from '../../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { BootstrapAdminDto, LoginDto, RegisterDto } from './dto/auth.dto.js';

class ChangePasswordDto {
  @IsString() @MinLength(1) @MaxLength(72) currentPassword!: string;
  @IsString() @MinLength(10) @MaxLength(72) newPassword!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto) { return apiResponse(await this.authService.register(dto)); }

  @Post('bootstrap-admin')
  @HttpCode(HttpStatus.CREATED)
  async bootstrapAdmin(@Body() dto: BootstrapAdminDto, @Headers('x-admin-bootstrap-token') token?: string) {
    return apiResponse(await this.authService.bootstrapAdmin(dto, token));
  }

  @Post('login')
  async login(@Body() dto: LoginDto) { return apiResponse(await this.authService.login(dto)); }

  @Post('logout')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Headers('authorization') authorization: string) {
    return apiResponse(await this.authService.logout(authorization.slice(7).trim()));
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@CurrentUser() user: AuthenticatedUser) { return apiResponse(user); }

  @Post('change-password')
  @UseGuards(AuthGuard)
  async changePassword(@CurrentUser() user: AuthenticatedUser, @Body() body: ChangePasswordDto) {
    return apiResponse(await this.authService.changePassword(user.id, body.currentPassword, body.newPassword));
  }
}

