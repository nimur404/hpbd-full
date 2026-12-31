import { Module } from '@nestjs/common';
import { RealtimeNotificationsService } from './realtime-notifications.service.js';

@Module({ providers: [RealtimeNotificationsService], exports: [RealtimeNotificationsService] })
export class RealtimeEventsModule {}
