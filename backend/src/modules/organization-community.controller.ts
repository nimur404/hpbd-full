import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { CreateOrganizationCommunityMessageDto, CreateOrganizationHelpTicketDto, UpdateOrganizationHelpTicketStatusDto } from './organization-community.dto.js';
import { OrganizationCommunityService } from './organization-community.service.js';

@Controller('organizations/:organizationId/community')
export class OrganizationCommunityController {
  constructor(private readonly community: OrganizationCommunityService) {}

  @Get() async getCommunity(@Param('organizationId') id: string) { return apiResponse(await this.community.getCommunity(id)); }

  @Get('me') @UseGuards(AuthGuard) async getMembership(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.getMembership(id, user)); }

  @Get('members') @UseGuards(AuthGuard) async listMembers(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.listMembers(id, user)); }

  @Post('join') @UseGuards(AuthGuard) async join(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.join(id, user)); }

  @Delete('leave') @UseGuards(AuthGuard) async leave(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.leave(id, user)); }

  @Post('messages') @UseGuards(AuthGuard) async createMessage(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOrganizationCommunityMessageDto) { return apiResponse(await this.community.createMessage(id, user, dto.body)); }

  @Post('messages/:messageId/pin') @UseGuards(AuthGuard) async pinMessage(@Param('organizationId') id: string, @Param('messageId') messageId: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.pinMessage(id, messageId, user)); }

  @Delete('members/:userId') @UseGuards(AuthGuard) async removeMember(@Param('organizationId') id: string, @Param('userId') userId: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.removeMember(id, userId, user)); }

  @Post('tickets') @UseGuards(AuthGuard) async createTicket(@Param('organizationId') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOrganizationHelpTicketDto) { return apiResponse(await this.community.createTicket(id, user, dto)); }

  @Patch('tickets/:ticketId/status') @UseGuards(AuthGuard) async updateTicketStatus(@Param('organizationId') id: string, @Param('ticketId') ticketId: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateOrganizationHelpTicketStatusDto) { return apiResponse(await this.community.updateTicketStatus(id, ticketId, user, dto)); }

  @Post('tickets/:ticketId/help') @UseGuards(AuthGuard) async helpTicket(@Param('organizationId') id: string, @Param('ticketId') ticketId: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.helpTicket(id, ticketId, user, true)); }

  @Delete('tickets/:ticketId/help') @UseGuards(AuthGuard) async stopHelping(@Param('organizationId') id: string, @Param('ticketId') ticketId: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.community.helpTicket(id, ticketId, user, false)); }
}
