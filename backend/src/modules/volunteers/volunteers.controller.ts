import { Body, Controller, Get, Put, Query, UseGuards } from '@nestjs/common';
import { apiResponse } from '../../common/interfaces/api-response.interface.js';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { ListVolunteersQueryDto } from './dto/list-volunteers-query.dto.js';
import { UpsertVolunteerProfileDto } from './dto/upsert-volunteer-profile.dto.js';
import { VolunteersService } from './volunteers.service.js';

@Controller('volunteers')
export class VolunteersController {
  constructor(private readonly volunteersService: VolunteersService) {}

  @Get()
  async list(@Query() query: ListVolunteersQueryDto) { return apiResponse(await this.volunteersService.list(query)); }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMine(@CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.volunteersService.getMine(user)); }

  @Put('me/profile')
  @UseGuards(AuthGuard)
  async saveMine(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertVolunteerProfileDto) {
    return apiResponse(await this.volunteersService.saveMine(user, dto));
  }
}

