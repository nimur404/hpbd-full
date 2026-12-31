import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../../generated/prisma-realtime/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator.js';
import { UpsertVolunteerProfileDto } from './dto/upsert-volunteer-profile.dto.js';
import { ListVolunteersQueryDto } from './dto/list-volunteers-query.dto.js';
import { Prisma } from '../../generated/prisma-realtime/client.js';
import { composeLocation } from '../locations.dto.js';
import { normalizeBloodGroups } from '../../common/blood-groups.js';

@Injectable()
export class VolunteersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListVolunteersQueryDto) {
    const locationFilters: Prisma.VolunteerProfileWhereInput[] = [];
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
    const categoryValues = category
      ? [category.id, category.slug, category.name, ...this.legacyCategoryValues(category)]
      : [];
    const profiles = await this.prisma.volunteerProfile.findMany({
      where: {
        ...(category ? { skills: { hasSome: categoryValues } } : {}),
        ...(query.available !== undefined ? { isAvailable: query.available === 'true' } : {}),
        ...(query.bloodGroup ? { bloodGroups: { has: query.bloodGroup } } : {}),
        ...(locationFilters.length ? { AND: locationFilters } : {}),
      },
      include: { user: { select: { id: true, name: true, role: true } } },
      orderBy: [{ isAvailable: 'desc' }, { updatedAt: 'desc' }],
    });
    const skillValues = [...new Set(profiles.flatMap((profile) => profile.skills))];
    const legacySlugByValue: Record<string, string> = {
      medical: 'doctors-&-clinics',
      'medical assistance': 'doctors-&-clinics',
      'first-aid': 'doctors-&-clinics',
      'first aid': 'doctors-&-clinics',
      blood: 'blood-banks-&-blood-donors',
      'blood donation': 'blood-banks-&-blood-donors',
      transport: 'emergency-transport',
      community: 'community-support',
      'community support': 'community-support',
      other: 'other-assistance',
    };
    const categories = await this.prisma.serviceCategory.findMany({
      where: {
        OR: [
          { id: { in: skillValues.filter((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) } },
          { slug: { in: skillValues } },
          { name: { in: skillValues } },
          { slug: { in: skillValues.map((value) => legacySlugByValue[value.toLowerCase()]).filter((slug): slug is string => Boolean(slug)) } },
        ],
      },
    });
    const categoryNames = new Map<string, string>(categories.flatMap((serviceCategory): [string, string][] => [
      [serviceCategory.id, serviceCategory.name],
      [serviceCategory.slug, serviceCategory.name],
      [serviceCategory.name.toLowerCase(), serviceCategory.name],
      ...this.legacyCategoryValues(serviceCategory).map((value): [string, string] => [value, serviceCategory.name]),
    ]));
    return profiles.map((profile) => ({
      id: profile.id, userId: profile.userId, name: profile.user.name, role: profile.user.role,
      phone: profile.phone, location: profile.location, division: profile.division, district: profile.district, upazila: profile.upazila, bio: profile.bio,
      skills: profile.skills.map((value) => categoryNames.get(value) ?? categoryNames.get(value.toLowerCase()) ?? value),
      skillCategoryIds: profile.skills,
      categories: profile.skills.map((value) => categories.find((serviceCategory) => serviceCategory.id === value || serviceCategory.slug === value || serviceCategory.name.toLowerCase() === value.toLowerCase())).filter(Boolean),
      availability: profile.availability, radiusKm: profile.radiusKm, available: profile.isAvailable,
      bloodGroups: profile.bloodGroups,
      verified: false,
    }));
  }

  async getMine(user: AuthenticatedUser) {
    this.ensureVolunteer(user);
    return this.prisma.volunteerProfile.findUnique({ where: { userId: user.id } });
  }

  async saveMine(user: AuthenticatedUser, dto: UpsertVolunteerProfileDto) {
    this.ensureVolunteer(user);
    const skills = [...new Set(dto.skills.map((skill) => skill.trim()).filter(Boolean))];
    const categories = await this.prisma.serviceCategory.findMany({
      where: {
        OR: [
          { id: { in: skills.filter((value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) } },
          { slug: { in: skills } },
          { name: { in: skills } },
        ],
      },
    });
    const categoryIdsByAlias = new Map<string, string>(categories.flatMap((category): [string, string][] => [
      [category.id, category.id],
      [category.slug, category.id],
      [category.name.toLowerCase(), category.id],
      ...this.legacyCategoryValues(category).map((value): [string, string] => [value, category.id]),
    ]));
    const categoryIds = [...new Set(skills
      .map((value) => categoryIdsByAlias.get(value) ?? categoryIdsByAlias.get(value.toLowerCase()))
      .filter((id): id is string => typeof id === 'string'))];
    if (!skills.length || categoryIds.length !== skills.length) throw new BadRequestException('Choose one or more available service categories');
    const selectedCategories = categories.filter((category) => categoryIds.includes(category.id));
    const requiresBloodGroups = selectedCategories.some((category) => category.icon === 'blood' || /blood/i.test(`${category.slug} ${category.name}`));
    const bloodGroups = normalizeBloodGroups(dto.bloodGroups);
    if (requiresBloodGroups && bloodGroups.length === 0) throw new BadRequestException('Select at least one blood group for blood donation services');
    const data = { ...dto, location: composeLocation(dto), skills: categoryIds, bloodGroups: requiresBloodGroups ? bloodGroups : [] };
    return this.prisma.volunteerProfile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });
  }

  private ensureVolunteer(user: AuthenticatedUser) {
    if (user.role !== UserRole.VOLUNTEER) throw new ForbiddenException('Volunteer account required');
  }

  private legacyCategoryValues(category: { slug: string }) {
    const aliases: Record<string, string[]> = {
      'doctors-&-clinics': ['medical', 'medical assistance', 'first-aid', 'first aid'],
      'blood-banks-&-blood-donors': ['blood', 'blood donation'],
      'emergency-transport': ['transport'],
      'community-support': ['community', 'community support'],
      'other-assistance': ['other'],
    };
    return aliases[category.slug] ?? [];
  }
}

