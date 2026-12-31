import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { apiResponse } from '../../common/interfaces/api-response.interface.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
@UseGuards(AuthGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    return apiResponse(await this.dashboardService.getMine(user));
  }
}
