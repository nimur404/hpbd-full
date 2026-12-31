import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { ListPaidServicesQueryDto, UpsertPaidServiceProfileDto } from './paid-services.dto.js';
import { Prisma } from '../generated/prisma-realtime/client.js';
import { composeLocation } from './locations.dto.js';
import { normalizeBloodGroups } from '../common/blood-groups.js';

@Injectable()
export class PaidServicesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListPaidServicesQueryDto) {
    const locationFilters: Prisma.PaidServiceProfileWhereInput[] = [];
    for (const field of ['division', 'district', 'upazila'] as const) {
      const selected = query[field]?.trim();
      if (selected) locationFilters.push({ OR: [{ [field]: { equals: selected, mode: 'insensitive' } }, { location: { contains: selected, mode: 'insensitive' } }] });
    }
    if (query.location?.trim()) locationFilters.push({ location: { contains: query.location.trim(), mode: 'insensitive' } });
    const category = query.category
      ? await this.prisma.serviceCategory.findFirst({
          where: {
            isActive: true,
            ...(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(query.category)
              ? { id: query.category }
              : { slug: query.category }),
          },
        })
      : null;
    if (query.category && !category) return [];
    // Accept names and IDs as aliases so older saved profiles remain discoverable.
    const categoryValues = category ? [category.slug, category.name, category.id] : [];
    const profiles = await this.prisma.paidServiceProfile.findMany({
      where: {
        ...(category ? { services: { hasSome: categoryValues } } : {}),
        ...(query.bloodGroup ? { bloodGroups: { has: query.bloodGroup } } : {}),
        ...(locationFilters.length ? { AND: locationFilters } : {}),
      },
      include: { user: { select: { id: true, name: true, role: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    const serviceValues = [...new Set(profiles.flatMap((profile) => profile.services))];
    const categories = await this.prisma.serviceCategory.findMany({
      where: {
        OR: [
          { slug: { in: serviceValues } },
          { name: { in: serviceValues } },
          { id: { in: serviceValues.filter((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) } },
        ],
      },
    });
    const categoryMap = new Map(categories.flatMap((serviceCategory) => [
      [serviceCategory.slug, serviceCategory],
      [serviceCategory.name.toLowerCase(), serviceCategory],
      [serviceCategory.id, serviceCategory],
    ]));
    return profiles.map(({ user, ...profile }) => ({
      ...profile,
      categories: profile.services.map((value) => categoryMap.get(value) ?? categoryMap.get(value.toLowerCase())).filter(Boolean),
      name: user.name,
      userId: user.id,
      role: user.role,
    }));
  }

  async getMine(user: AuthenticatedUser) {
    this.ensurePaidService(user);
    return this.prisma.paidServiceProfile.findUnique({ where: { userId: user.id } });
  }

  async saveMine(user: AuthenticatedUser, dto: UpsertPaidServiceProfileDto) {
    this.ensurePaidService(user);
    const services = [...new Set(dto.services.map((service) => service.trim()).filter(Boolean))];
    const categories = await this.prisma.serviceCategory.findMany({
      where: {
        OR: [
          { id: { in: services.filter((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) } },
          { slug: { in: services } },
          { name: { in: services } },
        ],
      },
    });
    const categoryMap = new Map(categories.flatMap((category) => [
      [category.id, category.id],
      [category.slug, category.id],
      [category.name.toLowerCase(), category.id],
    ]));
    const categoryIds = [...new Set(services
      .map((value) => categoryMap.get(value) ?? categoryMap.get(value.toLowerCase()))
      .filter((id): id is string => typeof id === 'string'))];
    if (services.length === 0 || categoryIds.length !== services.length) throw new BadRequestException('Choose one or more available service categories');
    const selectedCategories = categories.filter((category) => categoryIds.includes(category.id));
    const requiresBloodGroups = selectedCategories.some((category) => category.icon === 'blood' || /blood/i.test(`${category.slug} ${category.name}`));
    const bloodGroups = normalizeBloodGroups(dto.bloodGroups);
    if (requiresBloodGroups && bloodGroups.length === 0) throw new BadRequestException('Select at least one blood group for blood donation services');
    const data = {
      ...dto,
      phone: dto.phone.trim(), location: composeLocation(dto), division: dto.division.trim(), district: dto.district.trim(), upazila: dto.upazila.trim(), description: dto.description.trim(),
      pricingDetails: dto.pricingDetails?.trim() || null,
      services: categoryIds,
      bloodGroups: requiresBloodGroups ? bloodGroups : [],
    };
    return this.prisma.paidServiceProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });
  }

  private ensurePaidService(user: AuthenticatedUser) {
    if (user.role !== UserRole.PAID_SERVICE) throw new ForbiddenException('Paid service account required');
  }
}
