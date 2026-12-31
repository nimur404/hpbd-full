import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator.js';
import { PrismaService } from '../../database/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getMine(user: AuthenticatedUser) {
    const record = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true, name: true, email: true, phone: true, location: true, division: true, district: true, upazila: true, role: true, createdAt: true,
        volunteerProfile: true,
        organizationProfile: true,
        paidServiceProfile: true,
      },
    });
    if (!record) throw new NotFoundException('User not found');
    const profileComplete = record.role === 'USER' ? true : record.role === 'VOLUNTEER' ? Boolean(record.volunteerProfile) : record.role === 'ORGANIZATION' ? Boolean(record.organizationProfile) : Boolean(record.paidServiceProfile);
    return {
      account: { id: record.id, name: record.name, email: record.email, phone: record.phone, location: record.location, division: record.division, district: record.district, upazila: record.upazila, role: record.role, joinedAt: record.createdAt },
      volunteerProfile: record.volunteerProfile,
      organizationProfile: record.organizationProfile,
      paidServiceProfile: record.paidServiceProfile,
      profileComplete,
      nextActions: profileComplete ? [] : [record.role === 'VOLUNTEER' ? 'Complete your volunteer profile to appear in the volunteer directory.' : record.role === 'ORGANIZATION' ? 'Complete your organization profile so people can discover your services.' : 'Choose your paid services and add your provider details.'],
    };
  }
}
