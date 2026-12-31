import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AdminOverviewService } from './admin-overview.service.js';

@Controller('admin/overview')
@UseGuards(AuthGuard)
export class AdminOverviewController {
  constructor(private readonly overview: AdminOverviewService) {}

  @Get()
  async getOverview(@CurrentUser() user: AuthenticatedUser) {
    return apiResponse(await this.overview.getOverview(user));
  }

}
