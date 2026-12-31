import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { OrganizationCommunityService } from './organization-community.service.js';

@Controller('organizations/community')
@UseGuards(AuthGuard)
export class MyOrganizationCommunitiesController {
  constructor(private readonly community: OrganizationCommunityService) {}

  @Get('mine')
  async listMine(@CurrentUser() user: AuthenticatedUser) {
    return apiResponse(await this.community.listMine(user));
  }
}
