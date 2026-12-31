import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { MessagesController } from './messages.controller.js';
import { MessagesGateway } from './messages.gateway.js';
import { MessagingService } from './messaging.service.js';
import { PushNotificationsController } from './push-notifications.controller.js';
import { PushNotificationsService } from './push-notifications.service.js';
import { RealtimeEventsModule } from './realtime-events.module.js';
import { OrganizationsModule } from './organizations.module.js';
import { AdminOverviewModule } from './admin-overview.module.js';

@Module({ imports: [AuthModule, RealtimeEventsModule, OrganizationsModule, AdminOverviewModule], controllers: [MessagesController, PushNotificationsController], providers: [MessagesGateway, MessagingService, PushNotificationsService] })
export class MessagingModule {}
