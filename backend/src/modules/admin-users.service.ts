import { ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(user: AuthenticatedUser, options: { search?: string; role?: string; page?: string; limit?: string }) {
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Admin account required');
    const page = Math.max(1, Number.parseInt(options.page ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(options.limit ?? '25', 10) || 25));
    const search = options.search?.trim();
    const role = Object.values(UserRole).includes(options.role as UserRole) ? options.role as UserRole : undefined;
    const where = {
      ...(role ? { role } : {}),
      ...(search ? { OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
        { phone: { contains: search, mode: 'insensitive' as const } },
        { volunteerProfile: { is: { phone: { contains: search, mode: 'insensitive' as const } } } },
        { organizationProfile: { is: { phone: { contains: search, mode: 'insensitive' as const } } } },
        { paidServiceProfile: { is: { phone: { contains: search, mode: 'insensitive' as const } } } },
      ] } : {}),
    };
    const [total, records] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({ where, select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true, volunteerProfile: { select: { phone: true } }, organizationProfile: { select: { phone: true, name: true } }, paidServiceProfile: { select: { phone: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    ]);
    return {
      users: records.map(({ volunteerProfile, organizationProfile, paidServiceProfile, ...record }) => ({ ...record, contact: record.phone ?? volunteerProfile?.phone ?? organizationProfile?.phone ?? paidServiceProfile?.phone ?? null, organizationName: organizationProfile?.name ?? null })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
