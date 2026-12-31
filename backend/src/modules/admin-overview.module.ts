import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { AdminOverviewController } from './admin-overview.controller.js';
import { AdminOverviewService } from './admin-overview.service.js';
import { AdminUsersController } from './admin-users.controller.js';
import { AdminUsersService } from './admin-users.service.js';

@Module({ imports: [AuthModule], controllers: [AdminOverviewController, AdminUsersController], providers: [AdminOverviewService, AdminUsersService], exports: [AdminOverviewService] })
export class AdminOverviewModule {}
