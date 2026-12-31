import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ServiceStationsController } from './service-stations.controller.js';
import { ServiceStationsService } from './service-stations.service.js';

@Module({ imports: [AuthModule], controllers: [ServiceStationsController], providers: [ServiceStationsService] })
export class ServiceStationsModule {}
