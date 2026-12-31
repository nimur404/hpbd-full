import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './config/env.validation.js';
import { PrismaModule } from './database/prisma.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { VolunteersModule } from './modules/volunteers/volunteers.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { OrganizationsModule } from './modules/organizations.module.js';
import { PaidServicesModule } from './modules/paid-services.module.js';
import { ServiceCategoriesModule } from './modules/service-categories.module.js';
import { AdminOverviewModule } from './modules/admin-overview.module.js';
import { SiteSearchModule } from './modules/site-search.module.js';
import { MessagingModule } from './modules/messaging.module.js';
import { LocationsModule } from './modules/locations.module.js';
import { ServiceStationsModule } from './modules/service-stations.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    PrismaModule,
    HealthModule,
    UsersModule,
    AuthModule,
    VolunteersModule,
    DashboardModule,
    OrganizationsModule,
    PaidServicesModule,
    ServiceCategoriesModule,
    AdminOverviewModule,
    SiteSearchModule,
    MessagingModule,
    LocationsModule,
    ServiceStationsModule,
  ],
})
export class AppModule {}
