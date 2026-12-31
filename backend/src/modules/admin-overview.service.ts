import { ForbiddenException, Injectable } from '@nestjs/common';
import { cpus, freemem, totalmem } from 'node:os';
import { UserRole } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { getApiRequestsInLastThreeSeconds } from '../common/middleware/request-logging.middleware.js';

@Injectable()
export class AdminOverviewService {
  private previousCpuSample: { idle: number; total: number } | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async getOverview(user: AuthenticatedUser) {
    if (user.role !== UserRole.ADMIN) throw new ForbiddenException('Admin account required');
    const [users, usersByRole, volunteers, paidServiceProviders, organizations, posts, categories, activeCategories, followers, recentUsers, recentPosts] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      this.prisma.volunteerProfile.count(),
      this.prisma.paidServiceProfile.count(),
      this.prisma.organizationProfile.count(),
      this.prisma.organizationPost.count(),
      this.prisma.serviceCategory.count(),
      this.prisma.serviceCategory.count({ where: { isActive: true } }),
      this.prisma.organizationFollow.count(),
      this.prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 5 }),
      this.prisma.organizationPost.findMany({ select: { id: true, title: true, type: true, createdAt: true, organization: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);
    const roleCounts = Object.fromEntries(usersByRole.map(({ role, _count }) => [role, _count._all]));
    return {
      totals: { users, volunteers, paidServiceProviders, organizations, posts, categories, activeCategories, archivedCategories: categories - activeCategories, organizationFollowers: followers },
      usersByRole: roleCounts,
      recentUsers,
      recentPosts,
    };
  }

  async getLiveSystemMetrics() {
    const cpuSamples = cpus();
    const currentCpu = cpuSamples.reduce((totals, cpu) => {
      const cpuTotal = Object.values(cpu.times).reduce((sum, value) => sum + value, 0);
      return { idle: totals.idle + cpu.times.idle, total: totals.total + cpuTotal };
    }, { idle: 0, total: 0 });
    let hostCpuPercent: number | null = null;
    if (this.previousCpuSample) {
      const totalDelta = currentCpu.total - this.previousCpuSample.total;
      const idleDelta = currentCpu.idle - this.previousCpuSample.idle;
      if (totalDelta > 0) hostCpuPercent = Math.round(((totalDelta - idleDelta) / totalDelta) * 1000) / 10;
    }
    this.previousCpuSample = currentCpu;

    const memory = process.memoryUsage();
    const hostTotalMemory = totalmem();
    const hostUsedMemory = hostTotalMemory - freemem();
    let registeredUsers: number | null = null;
    try { registeredUsers = await this.prisma.user.count(); } catch { /* Continue sending host metrics if the database is unavailable. */ }
    let database: { connected: boolean; latencyMs: number | null } = { connected: false, latencyMs: null };
    const databaseStartedAt = performance.now();
    try {
      await this.prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
      database = { connected: true, latencyMs: Math.round((performance.now() - databaseStartedAt) * 10) / 10 };
    } catch {
      database = { connected: false, latencyMs: null };
    }

    return {
      sampledAt: new Date().toISOString(),
      registeredUsers,
      host: {
        cpuPercent: hostCpuPercent,
        cpuCores: cpuSamples.length,
        usedMemoryMb: Math.round(hostUsedMemory / 1024 / 1024),
        totalMemoryMb: Math.round(hostTotalMemory / 1024 / 1024),
        memoryPercent: Math.round((hostUsedMemory / hostTotalMemory) * 1000) / 10,
      },
      api: {
        processCount: 1,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryRssMb: Math.round(memory.rss / 1024 / 1024),
        requestsLastThreeSeconds: getApiRequestsInLastThreeSeconds(),
      },
      database,
    };
  }
}
