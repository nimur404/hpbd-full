import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { MessagingService } from './messaging.service.js';

class CreateConversationDto { @IsUUID() recipientId!: string; @IsOptional() @IsString() @MaxLength(160) context?: string; }

@Controller('messages/conversations')
@UseGuards(AuthGuard)
export class MessagesController {
  constructor(private readonly messaging: MessagingService) {}
  @Get() async list(@CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.messaging.listConversations(user)); }
  @Post() async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateConversationDto) { return apiResponse(await this.messaging.createConversation(user, dto.recipientId, dto.context)); }
  @Get(':id') async get(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return apiResponse(await this.messaging.getConversation(user, id)); }
}
