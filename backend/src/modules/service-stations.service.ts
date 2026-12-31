import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { ServiceStationRecordDto, ListServiceStationsQueryDto } from './service-stations.dto.js';

@Injectable()
export class ServiceStationsService {
  constructor(private readonly prisma: PrismaService) {}

  list(query: ListServiceStationsQueryDto) {
    const filters: Prisma.ServiceStationWhereInput[] = [{ isActive: true }];
    if (query.categoryId) filters.push({ categoryId: query.categoryId });
    for (const field of ['division', 'district', 'upazila'] as const) {
      const selected = query[field]?.trim();
      if (selected) filters.push({ [field]: { equals: selected, mode: 'insensitive' } });
    }
    if (query.search?.trim()) {
      const search = query.search.trim();
      filters.push({ OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { alternatePhone: { contains: search, mode: 'insensitive' } },
        { division: { contains: search, mode: 'insensitive' } },
        { district: { contains: search, mode: 'insensitive' } },
        { upazila: { contains: search, mode: 'insensitive' } },
      ] });
    }
    return this.prisma.serviceStation.findMany({ where: { AND: filters }, include: { category: { select: { id: true, name: true, slug: true } } }, orderBy: [{ name: 'asc' }, { division: 'asc' }, { district: 'asc' }] });
  }

  async create(user: AuthenticatedUser, dto: ServiceStationRecordDto) {
    this.ensureAdmin(user);
    await this.validateCategory(dto.categoryId);
    return this.prisma.serviceStation.create({ data: this.toData(dto), include: { category: { select: { id: true, name: true, slug: true } } } });
  }

  async createBulk(user: AuthenticatedUser, entries: ServiceStationRecordDto[]) {
    this.ensureAdmin(user);
    const categoryIds = [...new Set(entries.map((entry) => entry.categoryId))];
    await Promise.all(categoryIds.map((id) => this.validateCategory(id)));
    const created = await this.prisma.serviceStation.createMany({ data: entries.map((entry) => this.toData(entry)) });
    return { count: created.count };
  }

  async remove(user: AuthenticatedUser, id: string) {
    this.ensureAdmin(user);
    try {
      await this.prisma.serviceStation.delete({ where: { id } });
      return { removed: true, id };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') throw new NotFoundException('Station record not found');
      throw error;
    }
  }

  private async validateCategory(categoryId: string) {
    const category = await this.prisma.serviceCategory.findUnique({ where: { id: categoryId }, select: { id: true, name: true, isActive: true } });
    if (!category || !category.isActive || !/fire station|police station/i.test(category.name)) throw new NotFoundException('Choose an active Fire Station Info or Police Station category');
  }

  private toData(dto: ServiceStationRecordDto) {
    return {
      categoryId: dto.categoryId,
      name: dto.name.trim(),
      phone: dto.phone.trim(),
      alternatePhone: dto.alternatePhone?.trim() || null,
      division: dto.division.trim(),
      district: dto.district.trim(),
      upazila: dto.upazila.trim(),
    };
  }

  private ensureAdmin(user: AuthenticatedUser) {
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Admin account required');
  }
}
