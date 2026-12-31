import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { CreateServiceStationsBulkDto, ListServiceStationsQueryDto, ServiceStationRecordDto } from './service-stations.dto.js';
import { ServiceStationsService } from './service-stations.service.js';

@Controller('service-stations')
export class ServiceStationsController {
  constructor(private readonly stations: ServiceStationsService) {}

  @Get()
  async list(@Query() query: ListServiceStationsQueryDto) { return apiResponse(await this.stations.list(query)); }

  @Post('admin') @UseGuards(AuthGuard)
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: ServiceStationRecordDto) { return apiResponse(await this.stations.create(user, dto)); }

  @Post('admin/bulk') @UseGuards(AuthGuard)
  async createBulk(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateServiceStationsBulkDto) { return apiResponse(await this.stations.createBulk(user, dto.entries)); }

  @Delete('admin/:id') @UseGuards(AuthGuard)
  async remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return apiResponse(await this.stations.remove(user, id)); }
}
