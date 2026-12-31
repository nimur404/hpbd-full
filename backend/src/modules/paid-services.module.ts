import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PaidServicesController } from './paid-services.controller.js';
import { PaidServicesService } from './paid-services.service.js';

@Module({ imports: [AuthModule], controllers: [PaidServicesController], providers: [PaidServicesService] })
export class PaidServicesModule {}
