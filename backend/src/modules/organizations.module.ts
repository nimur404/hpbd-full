import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { OrganizationsController } from './organizations.controller.js';
import { OrganizationsService } from './organizations.service.js';
import { OrganizationCommunityController } from './organization-community.controller.js';
import { OrganizationCommunityService } from './organization-community.service.js';
import { MyOrganizationCommunitiesController } from './my-organization-communities.controller.js';
import { RealtimeEventsModule } from './realtime-events.module.js';

@Module({ imports: [AuthModule, RealtimeEventsModule], controllers: [OrganizationsController, OrganizationCommunityController, MyOrganizationCommunitiesController], providers: [OrganizationsService, OrganizationCommunityService], exports: [OrganizationCommunityService] })
export class OrganizationsModule {}
