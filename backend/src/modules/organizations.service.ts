import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { CreateOrganizationPostDto, UpsertOrganizationProfileDto } from './organizations.dto.js';
import { Prisma } from '../generated/prisma-realtime/client.js';
import { composeLocation, LocationFilterDto } from './locations.dto.js';
import { normalizeBloodGroups } from '../common/blood-groups.js';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}
  async list(query: LocationFilterDto & { bloodGroup?: string }) {
    const locationFilters: Prisma.OrganizationProfileWhereInput[] = [];
    for (const field of ['division', 'district', 'upazila'] as const) {
      const selected = query[field]?.trim();
      if (selected) locationFilters.push({ OR: [{ [field]: { equals: selected, mode: 'insensitive' } }, { location: { contains: selected, mode: 'insensitive' } }] });
    }
    if (query.location?.trim()) locationFilters.push({ location: { contains: query.location.trim(), mode: 'insensitive' } });
    if (query.bloodGroup) locationFilters.push({ bloodGroups: { has: query.bloodGroup } });
    return this.prisma.organizationProfile.findMany({ where: locationFilters.length ? { AND: locationFilters } : {}, include: { user: { select: { id: true, name: true } }, _count: { select: { followers: true, posts: true } } }, orderBy: { updatedAt: 'desc' }, take: 100 });
  }
  async findById(id: string) {
    const organization = await this.prisma.organizationProfile.findUnique({ where: { id }, include: { user: { select: { id: true, name: true } }, _count: { select: { followers: true, posts: true } } } });
    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }
  async listPosts(organizationId: string) {
    await this.findById(organizationId);
    return this.prisma.organizationPost.findMany({ where: { organizationId }, include: { author: { select: { id: true, name: true, role: true } } }, orderBy: { createdAt: 'desc' }, take: 100 });
  }
  async listPostsByCategory(category: string, query: LocationFilterDto) {
    if (!category?.trim()) throw new BadRequestException('Category is required');
    const selected = await this.prisma.serviceCategory.findFirst({ where: { isActive: true, OR: [{ id: category }, { slug: category }] } });
    if (!selected) throw new NotFoundException('Service category not found');
    const locationFilters: Prisma.OrganizationPostWhereInput[] = [];
    for (const field of ['division', 'district', 'upazila'] as const) {
      const selectedLocation = query[field]?.trim();
      if (selectedLocation) locationFilters.push({ OR: [{ [field]: { equals: selectedLocation, mode: 'insensitive' } }, { area: { contains: selectedLocation, mode: 'insensitive' } }, { organization: { is: { location: { contains: selectedLocation, mode: 'insensitive' } } } }] });
    }
    if (query.location?.trim()) locationFilters.push({ OR: [{ area: { contains: query.location.trim(), mode: 'insensitive' } }, { organization: { is: { location: { contains: query.location.trim(), mode: 'insensitive' } } } }] });
    return this.prisma.organizationPost.findMany({
      where: {
        AND: [
          { OR: [{ category: selected.id }, { category: selected.slug }, { category: { equals: selected.name, mode: 'insensitive' } }] },
          ...locationFilters,
        ],
      },
      include: { author: { select: { id: true, name: true, role: true } }, organization: { select: { id: true, name: true, type: true, location: true } } },
      orderBy: { createdAt: 'desc' }, take: 100,
    });
  }
  async isFollowing(organizationId: string, user: AuthenticatedUser) {
    await this.findById(organizationId);
    const follow = await this.prisma.organizationFollow.findUnique({ where: { organizationId_userId: { organizationId, userId: user.id } } });
    return { following: Boolean(follow) };
  }
  async follow(organizationId: string, user: AuthenticatedUser) {
    await this.findById(organizationId);
    await this.prisma.organizationFollow.upsert({ where: { organizationId_userId: { organizationId, userId: user.id } }, create: { organizationId, userId: user.id }, update: {} });
    return { following: true };
  }
  async unfollow(organizationId: string, user: AuthenticatedUser) {
    await this.prisma.organizationFollow.deleteMany({ where: { organizationId, userId: user.id } });
    return { following: false };
  }
  async createPost(organizationId: string, user: AuthenticatedUser, dto: CreateOrganizationPostDto) {
    await this.findById(organizationId);
    const follow = await this.prisma.organizationFollow.findUnique({ where: { organizationId_userId: { organizationId, userId: user.id } } });
    if (!follow) throw new ForbiddenException('Follow this organization before posting');
    let categoryId: string | null = null;
    if (dto.category?.trim()) {
      const value = dto.category.trim();
      const category = await this.prisma.serviceCategory.findFirst({ where: { isActive: true, OR: [{ id: value }, { slug: value }, { name: { equals: value, mode: 'insensitive' } }] } });
      if (!category) throw new BadRequestException('Choose an active service category');
      categoryId = category.id;
    }
    const location = composeLocation(dto);
    return this.prisma.organizationPost.create({ data: { organizationId, authorId: user.id, type: dto.type, title: dto.title.trim(), category: categoryId, description: dto.description.trim(), area: location || dto.area?.trim() || null, division: dto.division?.trim() || null, district: dto.district?.trim() || null, upazila: dto.upazila?.trim() || null, contact: dto.contact?.trim() || null }, include: { author: { select: { id: true, name: true, role: true } } } });
  }
  async getMine(user: AuthenticatedUser) { this.ensureOrganization(user); return this.prisma.organizationProfile.findUnique({ where: { userId: user.id } }); }
  async saveMine(user: AuthenticatedUser, dto: UpsertOrganizationProfileDto) {
    this.ensureOrganization(user);
    const services = [...new Set(dto.services.map((service) => service.trim()).filter(Boolean))];
    const bloodRelated = /blood/i.test(`${dto.type} ${services.join(' ')}`);
    const bloodGroups = normalizeBloodGroups(dto.bloodGroups);
    if (bloodRelated && bloodGroups.length === 0) throw new BadRequestException('Select at least one blood group for blood bank or donation services');
    const data = { ...dto, name: dto.name.trim(), type: dto.type.trim(), phone: dto.phone.trim(), contactEmail: dto.contactEmail.trim().toLowerCase(), location: composeLocation(dto), division: dto.division.trim(), district: dto.district.trim(), upazila: dto.upazila.trim(), website: dto.website?.trim() || null, description: dto.description.trim(), registrationNumber: dto.registrationNumber?.trim() || null, services, bloodGroups: bloodRelated ? bloodGroups : [] };
    return this.prisma.organizationProfile.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
  }
  private ensureOrganization(user: AuthenticatedUser) { if (user.role !== UserRole.ORGANIZATION) throw new ForbiddenException('Organization account required'); }
}
