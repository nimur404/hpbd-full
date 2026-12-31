import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserRole } from '../../generated/prisma-realtime/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { UpdateMyProfileDto } from '../dashboard/dto.js';
import { composeLocation } from '../locations.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findMe(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { volunteerProfile: true } });
    if (!user) throw new NotFoundException('User not found');
    return this.publicUser(user);
  }

  async updateMe(id: string, dto: UpdateMyProfileDto) {
    try {
      const user = await this.prisma.user.update({
        where: { id },
        data: {
          ...(dto.name ? { name: dto.name.trim() } : {}),
          ...(dto.email ? { email: dto.email.trim().toLowerCase() } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone.trim() || null } : {}),
          ...(dto.division !== undefined || dto.district !== undefined || dto.upazila !== undefined ? {
            division: dto.division?.trim() || null,
            district: dto.district?.trim() || null,
            upazila: dto.upazila?.trim() || null,
            location: composeLocation(dto),
          } : {}),
        },
        include: { volunteerProfile: true },
      });
      return this.publicUser(user);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }

  private publicUser(user: {
    id: string; name: string; email: string; role: UserRole; phone: string | null; location: string | null; division: string | null; district: string | null; upazila: string | null; createdAt: Date;
    volunteerProfile: unknown;
  }) {
    return { id: user.id, name: user.name, email: user.email, phone: user.phone, location: user.location, division: user.division, district: user.district, upazila: user.upazila, role: user.role, createdAt: user.createdAt, volunteerProfile: user.volunteerProfile };
  }
}
