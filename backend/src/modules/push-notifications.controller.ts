import { Body, Controller, Delete, Get, Post, UseGuards } from '@nestjs/common';
import { IsObject, IsString, IsUrl, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { PushNotificationsService } from './push-notifications.service.js';

class PushKeysDto { @IsString() @MaxLength(512) p256dh!: string; @IsString() @MaxLength(512) auth!: string; }
class PushSubscriptionDto { @IsUrl({ require_tld: false }) @MaxLength(4096) endpoint!: string; @IsObject() @ValidateNested() @Type(() => PushKeysDto) keys!: PushKeysDto; }

@Controller('notifications')
export class PushNotificationsController {
  constructor(private readonly push: PushNotificationsService) {}

  @Get('public-key') publicKey() { return apiResponse({ publicKey: this.push.getPublicKey() }); }
  @Post('subscriptions') @UseGuards(AuthGuard)
  async subscribe(@CurrentUser() user: AuthenticatedUser, @Body() dto: PushSubscriptionDto) { return apiResponse(await this.push.saveSubscription(user.id, dto)); }
  @Delete('subscriptions') @UseGuards(AuthGuard)
  async unsubscribe(@CurrentUser() user: AuthenticatedUser, @Body() dto: PushSubscriptionDto) { return apiResponse(await this.push.removeSubscription(user.id, dto.endpoint)); }
}
