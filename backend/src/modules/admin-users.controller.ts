import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AdminUsersService } from './admin-users.service.js';

@Controller('admin/users')
@UseGuards(AuthGuard)
export class AdminUsersController {
  constructor(private readonly users: AdminUsersService) {}

  @Get()
  async list(@CurrentUser() user: AuthenticatedUser, @Query('search') search?: string, @Query('role') role?: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return apiResponse(await this.users.list(user, { search, role, page, limit }));
  }
}
