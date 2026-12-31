import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ServiceCategoriesController } from './service-categories.controller.js';
import { ServiceCategoriesService } from './service-categories.service.js';

@Module({ imports: [AuthModule], controllers: [ServiceCategoriesController], providers: [ServiceCategoriesService] })
export class ServiceCategoriesModule {}
