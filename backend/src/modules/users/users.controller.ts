import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { apiResponse } from '../../common/interfaces/api-response.interface.js';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { UpdateMyProfileDto } from '../dashboard/dto.js';
import { UsersService } from './users.service.js';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async findMe(@CurrentUser() user: AuthenticatedUser) {
    return apiResponse(await this.usersService.findMe(user.id));
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateMyProfileDto) {
    return apiResponse(await this.usersService.updateMe(user.id, dto));
  }
}
