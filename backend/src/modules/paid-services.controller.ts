import { Body, Controller, Get, Put, Query, UseGuards } from '@nestjs/common';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from './auth/auth.guard.js';
import { ListPaidServicesQueryDto, UpsertPaidServiceProfileDto } from './paid-services.dto.js';
import { PaidServicesService } from './paid-services.service.js';

@Controller('paid-services')
export class PaidServicesController {
  constructor(private readonly paidServicesService: PaidServicesService) {}

  @Get()
  async list(@Query() query: ListPaidServicesQueryDto) { return apiResponse(await this.paidServicesService.list(query)); }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMine(@CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.paidServicesService.getMine(user)); }

  @Put('me/profile')
  @UseGuards(AuthGuard)
  async saveMine(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertPaidServiceProfileDto) { return apiResponse(await this.paidServicesService.saveMine(user, dto)); }
}
