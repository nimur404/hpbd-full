import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { apiResponse } from '../common/interfaces/api-response.interface.js';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from './auth/auth.guard.js';
import { CreateOrganizationPostDto, ListOrganizationPostsQueryDto, ListOrganizationsQueryDto, UpsertOrganizationProfileDto } from './organizations.dto.js';
import { OrganizationsService } from './organizations.service.js';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}
  @Get() async list(@Query() query: ListOrganizationsQueryDto) { return apiResponse(await this.organizationsService.list(query)); }
  @Get('posts') async listPostsByCategory(@Query() query: ListOrganizationPostsQueryDto) { return apiResponse(await this.organizationsService.listPostsByCategory(query.category, query)); }
  @Get('me') @UseGuards(AuthGuard) async getMine(@CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.organizationsService.getMine(user)); }
  @Put('me/profile') @UseGuards(AuthGuard) async saveMine(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertOrganizationProfileDto) { return apiResponse(await this.organizationsService.saveMine(user, dto)); }
  @Get(':id') async findById(@Param('id') id: string) { return apiResponse(await this.organizationsService.findById(id)); }
  @Get(':id/posts') async listPosts(@Param('id') id: string) { return apiResponse(await this.organizationsService.listPosts(id)); }
  @Get(':id/following') @UseGuards(AuthGuard) async following(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.organizationsService.isFollowing(id, user)); }
  @Post(':id/follow') @UseGuards(AuthGuard) async follow(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.organizationsService.follow(id, user)); }
  @Delete(':id/follow') @UseGuards(AuthGuard) async unfollow(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) { return apiResponse(await this.organizationsService.unfollow(id, user)); }
  @Post(':id/posts') @UseGuards(AuthGuard) async createPost(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOrganizationPostDto) { return apiResponse(await this.organizationsService.createPost(id, user, dto)); }
}
