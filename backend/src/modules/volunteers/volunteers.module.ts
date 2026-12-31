import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { VolunteersController } from './volunteers.controller.js';
import { VolunteersService } from './volunteers.service.js';

@Module({ imports: [AuthModule], controllers: [VolunteersController], providers: [VolunteersService] })
export class VolunteersModule {}
