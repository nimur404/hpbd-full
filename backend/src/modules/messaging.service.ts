import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';

@Injectable()
export class MessagingService {
  constructor(private readonly prisma: PrismaService) {}

  async listConversations(user: AuthenticatedUser) {
    const records = await this.prisma.conversation.findMany({
      where: { OR: [{ participantOneId: user.id }, { participantTwoId: user.id }] },
      include: { participantOne: { select: { id: true, name: true, role: true } }, participantTwo: { select: { id: true, name: true, role: true } }, messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map((record) => ({ id: record.id, context: record.context, updatedAt: record.updatedAt, participantIds: [record.participantOneId, record.participantTwoId], participants: [record.participantOne, record.participantTwo], messages: record.messages.reverse() }));
  }

  async createConversation(user: AuthenticatedUser, recipientId: string, context?: string) {
    if (recipientId === user.id) throw new ForbiddenException('You cannot message yourself');
    const recipient = await this.prisma.user.findUnique({ where: { id: recipientId }, select: { id: true } });
    if (!recipient) throw new NotFoundException('Account not found');
    const [participantOneId, participantTwoId] = [user.id, recipientId].sort();
    const conversation = await this.prisma.conversation.upsert({
      where: { participantOneId_participantTwoId: { participantOneId, participantTwoId } },
      create: { participantOneId, participantTwoId, context: context?.trim().slice(0, 160) || null },
      update: context?.trim() ? { context: context.trim().slice(0, 160) } : {},
      include: { participantOne: { select: { id: true, name: true, role: true } }, participantTwo: { select: { id: true, name: true, role: true } }, messages: { orderBy: { createdAt: 'desc' }, take: 100 } },
    });
    return { ...conversation, participantIds: [conversation.participantOneId, conversation.participantTwoId], participants: [conversation.participantOne, conversation.participantTwo], messages: conversation.messages.reverse() };
  }

  async getConversation(user: AuthenticatedUser, id: string) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id }, include: { participantOne: { select: { id: true, name: true, role: true } }, participantTwo: { select: { id: true, name: true, role: true } }, messages: { orderBy: { createdAt: 'desc' }, take: 500 }, callHistory: { orderBy: { startedAt: 'asc' } } } });
    if (!conversation) throw new NotFoundException('Conversation not found');
    this.ensureParticipant(conversation, user.id);
    return { ...conversation, participantIds: [conversation.participantOneId, conversation.participantTwoId], participants: [conversation.participantOne, conversation.participantTwo], messages: conversation.messages.reverse() };
  }

  async sendMessage(user: AuthenticatedUser, conversationId: string, body: string) {
    const normalizedBody = body?.trim();
    if (!normalizedBody || normalizedBody.length > 2000) throw new BadRequestException('Message must be between 1 and 2000 characters');
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }, select: { id: true, participantOneId: true, participantTwoId: true } });
    if (!conversation) throw new NotFoundException('Conversation not found');
    this.ensureParticipant(conversation, user.id);
    return this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({ data: { conversationId, senderId: user.id, body: normalizedBody }, include: { sender: { select: { id: true, name: true, role: true } } } });
      await tx.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
      return { ...message, conversationId };
    });
  }

  async getOtherParticipantId(user: AuthenticatedUser, conversationId: string) {
    const conversation = await this.prisma.conversation.findUnique({ where: { id: conversationId }, select: { participantOneId: true, participantTwoId: true } });
    if (!conversation) throw new NotFoundException('Conversation not found');
    this.ensureParticipant(conversation, user.id);
    return conversation.participantOneId === user.id ? conversation.participantTwoId : conversation.participantOneId;
  }

  private ensureParticipant(conversation: { participantOneId: string; participantTwoId: string }, userId: string) {
    if (conversation.participantOneId !== userId && conversation.participantTwoId !== userId) throw new ForbiddenException('You are not a participant in this conversation');
  }
}
