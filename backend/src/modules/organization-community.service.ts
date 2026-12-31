import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrganizationHelpTicketStatus, OrganizationCommunityMemberStatus } from '../generated/prisma-realtime/client.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { PrismaService } from '../database/prisma.service.js';
import { RealtimeNotificationsService } from './realtime-notifications.service.js';
import { CreateOrganizationHelpTicketDto, UpdateOrganizationHelpTicketStatusDto } from './organization-community.dto.js';

@Injectable()
export class OrganizationCommunityService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: RealtimeNotificationsService) {}

  async listMine(user: AuthenticatedUser) {
    const [organizations, counts] = await Promise.all([
      this.prisma.organizationProfile.findMany({
        where: { OR: [{ userId: user.id }, { communityMembers: { some: { userId: user.id, status: OrganizationCommunityMemberStatus.ACTIVE } } }] },
        select: { id: true, userId: true, name: true, location: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.organizationCommunityMember.groupBy({ by: ['organizationId'], where: { status: OrganizationCommunityMemberStatus.ACTIVE }, _count: { _all: true } }),
    ]);
    const countByOrganization = new Map(counts.map((item) => [item.organizationId, item._count._all]));
    return organizations.map((organization) => ({ id: organization.id, name: organization.name, location: organization.location, isAdmin: organization.userId === user.id, memberCount: countByOrganization.get(organization.id) ?? 0 }));
  }

  async getCommunity(organizationId: string) {
    const organization = await this.organization(organizationId);
    const [messages, tickets, memberCount] = await Promise.all([
      this.prisma.organizationCommunityMessage.findMany({
        where: { organizationId },
        include: { sender: { select: { id: true, name: true, role: true } }, pinnedBy: { select: { id: true, name: true } } },
        orderBy: [{ pinnedAt: 'desc' }, { createdAt: 'desc' }], take: 100,
      }),
      this.prisma.organizationHelpTicket.findMany({
        where: { organizationId },
        include: { creator: { select: { id: true, name: true } }, helpers: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } } },
        orderBy: { updatedAt: 'desc' }, take: 100,
      }),
      this.prisma.organizationCommunityMember.count({ where: { organizationId, status: OrganizationCommunityMemberStatus.ACTIVE } }),
    ]);
    return { organizationId, organizationName: organization.name, messages: messages.reverse(), tickets, memberCount };
  }

  async getMembership(organizationId: string, user: AuthenticatedUser) {
    const organization = await this.organization(organizationId);
    const membership = await this.prisma.organizationCommunityMember.findUnique({ where: { organizationId_userId: { organizationId, userId: user.id } } });
    const isAdmin = organization.userId === user.id;
    return { isAdmin, isMember: isAdmin || membership?.status === OrganizationCommunityMemberStatus.ACTIVE, status: membership?.status ?? (isAdmin ? 'ACTIVE' : null) };
  }

  async listMembers(organizationId: string, user: AuthenticatedUser) {
    await this.ensureAdmin(organizationId, user.id);
    return this.prisma.organizationCommunityMember.findMany({ where: { organizationId, status: OrganizationCommunityMemberStatus.ACTIVE }, include: { user: { select: { id: true, name: true, role: true } } }, orderBy: { joinedAt: 'asc' } });
  }

  async join(organizationId: string, user: AuthenticatedUser) {
    await this.organization(organizationId);
    return this.prisma.organizationCommunityMember.upsert({
      where: { organizationId_userId: { organizationId, userId: user.id } },
      create: { organizationId, userId: user.id },
      update: { status: OrganizationCommunityMemberStatus.ACTIVE, joinedAt: new Date(), removedAt: null },
    });
  }

  async leave(organizationId: string, user: AuthenticatedUser) {
    await this.organization(organizationId);
    const isOwner = await this.prisma.organizationProfile.findFirst({ where: { id: organizationId, userId: user.id }, select: { id: true } });
    if (isOwner) throw new ForbiddenException('Organization admins cannot leave their own community');
    const result = await this.prisma.organizationCommunityMember.updateMany({ where: { organizationId, userId: user.id, status: OrganizationCommunityMemberStatus.ACTIVE }, data: { status: OrganizationCommunityMemberStatus.REMOVED, removedAt: new Date() } });
    return { left: result.count > 0 };
  }

  async createMessage(organizationId: string, user: AuthenticatedUser, body: string) {
    await this.ensureMember(organizationId, user.id);
    const normalized = body?.trim();
    if (!normalized || normalized.length > 2000) throw new BadRequestException('Message must be between 1 and 2000 characters');
    return this.prisma.organizationCommunityMessage.create({ data: { organizationId, senderId: user.id, body: normalized }, include: { sender: { select: { id: true, name: true, role: true } }, pinnedBy: { select: { id: true, name: true } } } });
  }

  async pinMessage(organizationId: string, messageId: string, user: AuthenticatedUser) {
    await this.ensureAdmin(organizationId, user.id);
    const message = await this.prisma.organizationCommunityMessage.findFirst({ where: { id: messageId, organizationId } });
    if (!message) throw new NotFoundException('Community message not found');
    return this.prisma.organizationCommunityMessage.update({ where: { id: messageId }, data: { pinnedAt: message.pinnedAt ? null : new Date(), pinnedById: message.pinnedAt ? null : user.id }, include: { sender: { select: { id: true, name: true, role: true } }, pinnedBy: { select: { id: true, name: true } } } });
  }

  async removeMember(organizationId: string, targetUserId: string, user: AuthenticatedUser) {
    const organization = await this.ensureAdmin(organizationId, user.id);
    if (organization.userId === targetUserId) throw new ForbiddenException('The organization admin cannot be removed');
    const result = await this.prisma.organizationCommunityMember.updateMany({ where: { organizationId, userId: targetUserId, status: OrganizationCommunityMemberStatus.ACTIVE }, data: { status: OrganizationCommunityMemberStatus.REMOVED, removedAt: new Date() } });
    if (!result.count) throw new NotFoundException('Active community member not found');
    return { removed: true, userId: targetUserId };
  }

  async createTicket(organizationId: string, user: AuthenticatedUser, dto: CreateOrganizationHelpTicketDto) {
    await this.ensureMember(organizationId, user.id);
    return this.prisma.organizationHelpTicket.create({ data: { organizationId, creatorId: user.id, title: dto.title.trim(), description: dto.description.trim() }, include: { creator: { select: { id: true, name: true } }, helpers: { include: { user: { select: { id: true, name: true } } } } } });
  }

  async updateTicketStatus(organizationId: string, ticketId: string, user: AuthenticatedUser, dto: UpdateOrganizationHelpTicketStatusDto) {
    const ticket = await this.prisma.organizationHelpTicket.findFirst({ where: { id: ticketId, organizationId } });
    if (!ticket) throw new NotFoundException('Help ticket not found');
    if (ticket.creatorId !== user.id) throw new ForbiddenException('Only the person who posted this ticket can change its status');
    return this.prisma.organizationHelpTicket.update({ where: { id: ticketId }, data: { status: dto.status as OrganizationHelpTicketStatus }, include: { creator: { select: { id: true, name: true } }, helpers: { include: { user: { select: { id: true, name: true } } } } } });
  }

  async helpTicket(organizationId: string, ticketId: string, user: AuthenticatedUser, helping: boolean) {
    await this.ensureMember(organizationId, user.id);
    const ticket = await this.prisma.organizationHelpTicket.findFirst({ where: { id: ticketId, organizationId } });
    if (!ticket) throw new NotFoundException('Help ticket not found');
    if (ticket.creatorId === user.id) throw new BadRequestException('Ticket creators cannot join as a helper');
    if (ticket.status === OrganizationHelpTicketStatus.RESOLVED || ticket.status === OrganizationHelpTicketStatus.CLOSED) throw new BadRequestException('This ticket is closed to new helpers');
    if (helping) {
      const existing = await this.prisma.organizationHelpTicketHelper.findUnique({ where: { ticketId_userId: { ticketId, userId: user.id } }, select: { id: true } });
      if (!existing) {
        await this.prisma.organizationHelpTicketHelper.create({ data: { ticketId, userId: user.id } });
        this.notifications.notifyUser(ticket.creatorId, {
          id: `ticket-help-${ticketId}-${user.id}-${Date.now()}`,
          title: `${user.name} offered to help with your ticket`,
          message: 'Open the organization community to chat and update the ticket status when needed.',
          url: `/messages/${organizationId}`,
          createdAt: new Date().toISOString(),
        });
      }
    } else await this.prisma.organizationHelpTicketHelper.deleteMany({ where: { ticketId, userId: user.id } });
    return this.prisma.organizationHelpTicket.findUniqueOrThrow({ where: { id: ticketId }, include: { creator: { select: { id: true, name: true } }, helpers: { include: { user: { select: { id: true, name: true } } } } } });
  }

  private async organization(id: string) {
    const organization = await this.prisma.organizationProfile.findUnique({ where: { id }, select: { id: true, userId: true, name: true } });
    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }

  private async ensureAdmin(organizationId: string, userId: string) {
    const organization = await this.organization(organizationId);
    if (organization.userId !== userId) throw new ForbiddenException('Only the organization admin can manage this community');
    return organization;
  }

  private async ensureMember(organizationId: string, userId: string) {
    const organization = await this.organization(organizationId);
    if (organization.userId === userId) return organization;
    const member = await this.prisma.organizationCommunityMember.findUnique({ where: { organizationId_userId: { organizationId, userId } }, select: { status: true } });
    if (member?.status !== OrganizationCommunityMemberStatus.ACTIVE) throw new ForbiddenException('Join this organization community first');
    return organization;
  }
}
