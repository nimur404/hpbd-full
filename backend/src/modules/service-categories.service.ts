import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { CreateServiceCategoryDto, UpdateServiceCategoryDto } from './service-categories.dto.js';

@Injectable()
export class ServiceCategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  listActive() { return this.prisma.serviceCategory.findMany({ where: { isActive: true }, orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }] }); }

  async listAll(user: AuthenticatedUser) {
    this.ensureAdmin(user);
    const categories = await this.prisma.serviceCategory.findMany({ orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }] });
    return Promise.all(categories.map(async (category) => ({
      ...category,
      providerCount: await this.prisma.paidServiceProfile.count({ where: { services: { has: category.slug } } }),
    })));
  }

  async create(user: AuthenticatedUser, dto: CreateServiceCategoryDto) {
    this.ensureAdmin(user);
    const slug = this.makeSlug(dto.slug || dto.name);
    try {
      return await this.prisma.serviceCategory.create({ data: { name: dto.name.trim(), slug, description: dto.description?.trim() || null, icon: dto.icon ?? 'other', displayOrder: dto.displayOrder ?? 0 } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('A category with this slug already exists');
      throw error;
    }
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateServiceCategoryDto) {
    this.ensureAdmin(user);
    try {
      return await this.prisma.serviceCategory.update({ where: { id }, data: { ...(dto.name !== undefined ? { name: dto.name.trim() } : {}), ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}), ...(dto.icon ? { icon: dto.icon } : {}), ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}), ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}) } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') throw new NotFoundException('Service category not found');
      throw error;
    }
  }

  async archive(user: AuthenticatedUser, id: string) {
    return this.update(user, id, { isActive: false });
  }

  private makeSlug(value: string) {
    const slug = value.trim().toLowerCase().replace(/&/g, '-and-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug) throw new ConflictException('Category name must include letters or numbers');
    return slug;
  }

  private ensureAdmin(user: AuthenticatedUser) {
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Admin account required');
  }
}
