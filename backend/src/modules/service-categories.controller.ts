import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthGuard } from './auth/auth.guard.js';
import { CreateServiceCategoryDto, UpdateServiceCategoryDto } from './service-categories.dto.js';
import { ServiceCategoriesService } from './service-categories.service.js';

@Controller('service-categories')
export class ServiceCategoriesController {
  constructor(private readonly categories: ServiceCategoriesService) {}

  @Get() async list() { return apiResponse(await this.categories.listActive()); }

  @Get('admin') @UseGuards(AuthGuard)
  async listAll(@CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.categories.listAll(user)); }

  @Post() @UseGuards(AuthGuard)
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateServiceCategoryDto) { return apiResponse(await this.categories.create(user, dto)); }

  @Patch(':id') @UseGuards(AuthGuard)
  async update(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: UpdateServiceCategoryDto) { return apiResponse(await this.categories.update(user, id, dto)); }

  @Delete(':id') @UseGuards(AuthGuard)
  async archive(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) { return apiResponse(await this.categories.archive(user, id)); }
}
