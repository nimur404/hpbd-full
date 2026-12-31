import { createHash } from 'node:crypto';
import { ConnectedSocket, MessageBody, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { OnModuleDestroy } from '@nestjs/common';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../database/prisma.service.js';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator.js';
import { MessagingService } from './messaging.service.js';
import { PushNotificationsService } from './push-notifications.service.js';
import { RealtimeNotificationsService } from './realtime-notifications.service.js';
import { OrganizationCommunityService } from './organization-community.service.js';
import { AdminOverviewService } from './admin-overview.service.js';

type MessageEventData = { conversationId?: string; body?: string; requestId?: string };
type CallSession = { callId: string; conversationId: string; callerId: string; recipientId: string; callerSocketId: string; recipientSocketId: string; mediaType: 'audio' | 'video'; state: 'ringing' | 'active'; historySaved: boolean; timer?: ReturnType<typeof setTimeout> };
type CallInviteData = { conversationId?: string; callId?: string; mediaType?: 'audio' | 'video'; offer?: { type?: string; sdp?: string } };
type CallData = { callId?: string; description?: { type?: string; sdp?: string }; candidate?: Record<string, unknown> };
const userRoom = (id: string) => `user:${id}`;
const conversationRoom = (id: string) => `conversation:${id}`;
const organizationCommunityRoom = (id: string) => `organization-community:${id}`;

@WebSocketGateway({ cors: { origin: process.env.FRONTEND_URL ?? 'http://localhost:3000', credentials: true } })
export class MessagesGateway implements OnGatewayInit, OnGatewayDisconnect, OnModuleDestroy {
  @WebSocketServer() server!: Server;
  private readonly calls = new Map<string, CallSession>();
  private readonly callsByUser = new Map<string, string>();
  private readonly callSocketsByUser = new Map<string, Set<string>>();
  private readonly systemMetricsSubscribers = new Set<string>();
  private readonly activeResourceAlerts = new Set<'cpu' | 'memory'>();
  private metricsTimer?: ReturnType<typeof setInterval>;
  private isBroadcastingMetrics = false;

  constructor(private readonly prisma: PrismaService, private readonly messaging: MessagingService, private readonly community: OrganizationCommunityService, private readonly push: PushNotificationsService, private readonly notifications: RealtimeNotificationsService, private readonly adminOverview: AdminOverviewService) {}

  afterInit(server: Server) {
    this.notifications.attach(server);
    void this.broadcastSystemMetrics(server);
    this.metricsTimer = setInterval(() => void this.broadcastSystemMetrics(server), 3000);
    this.metricsTimer.unref?.();
    server.use(async (socket, next) => {
      try {
        const token = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : '';
        if (!token || token.length > 256) return next(new Error('Authentication required'));
        const tokenHash = createHash('sha256').update(token).digest('hex');
        const session = await this.prisma.authSession.findUnique({ where: { tokenHash }, include: { user: true } });
        if (!session || session.expiresAt <= new Date()) return next(new Error('Session expired'));
        socket.data.user = { id: session.user.id, name: session.user.name, email: session.user.email, role: session.user.role } satisfies AuthenticatedUser;
        next();
      } catch { next(new Error('Unable to authenticate socket')); }
    });
  }

  onModuleDestroy() {
    if (this.metricsTimer) clearInterval(this.metricsTimer);
  }

  private async broadcastSystemMetrics(server: Server) {
    const hasAdmins = Boolean(server.sockets.adapter.rooms.get('admins')?.size);
    if (!this.systemMetricsSubscribers.size && !hasAdmins) {
      this.activeResourceAlerts.clear();
      return;
    }
    if (this.isBroadcastingMetrics) return;
    this.isBroadcastingMetrics = true;
    try {
      const metrics = await this.adminOverview.getLiveSystemMetrics();
      if (this.systemMetricsSubscribers.size) server.to('admin:system').emit('admin:system-metrics', metrics);
      this.checkResourceThreshold(server, 'cpu', metrics.host.cpuPercent, 'CPU usage');
      this.checkResourceThreshold(server, 'memory', metrics.host.memoryPercent, 'RAM usage');
    } catch {
      // Leave the admin dashboard at its last known metrics during a sample failure.
    } finally {
      this.isBroadcastingMetrics = false;
    }
  }

  private checkResourceThreshold(server: Server, key: 'cpu' | 'memory', value: number | null, label: string) {
    if (value == null) return;
    if (value <= 80) {
      this.activeResourceAlerts.delete(key);
      return;
    }
    if (this.activeResourceAlerts.has(key)) return;

    this.activeResourceAlerts.add(key);
    const alert = {
      id: `${key}-${Date.now()}`,
      type: 'RESOURCE_THRESHOLD',
      title: `High ${label}`,
      message: `Server ${label.toLowerCase()} is ${value}%, above the 80% limit.`,
      metric: key,
      value,
      threshold: 80,
      createdAt: new Date().toISOString(),
    };
    server.to('admins').emit('admin:system:alert', alert);
  }

  handleConnection(client: Socket) {
    const user = client.data.user as AuthenticatedUser | undefined;
    if (user) {
      void client.join(userRoom(user.id));
      if (user.role === 'ADMIN') void client.join('admins');
      if (client.handshake.auth?.channel === 'calls') {
        const socketIds = this.callSocketsByUser.get(user.id) ?? new Set<string>();
        socketIds.add(client.id);
        this.callSocketsByUser.set(user.id, socketIds);
      }
    }
  }

  @SubscribeMessage('admin:system:subscribe')
  async subscribeAdminSystemMetrics(@ConnectedSocket() client: Socket) {
    const user = client.data.user as AuthenticatedUser | undefined;
    if (user?.role !== 'ADMIN') {
      client.emit('admin:system:error', { message: 'Administrator access required' });
      return;
    }
    this.systemMetricsSubscribers.add(client.id);
    await client.join('admin:system');
    client.emit('admin:system:subscribed');
    await this.broadcastSystemMetrics(this.server);
  }

  @SubscribeMessage('admin:system:unsubscribe')
  async unsubscribeAdminSystemMetrics(@ConnectedSocket() client: Socket) {
    this.systemMetricsSubscribers.delete(client.id);
    await client.leave('admin:system');
  }

  @SubscribeMessage('conversation:join')
  async joinConversation(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.conversationId) throw new Error('Conversation is required');
      await this.messaging.getConversation(user, payload.conversationId);
      await client.join(conversationRoom(payload.conversationId));
      return { event: 'conversation:joined', data: { conversationId: payload.conversationId } };
    } catch (error) {
      return { event: 'message:error', data: { message: error instanceof Error ? error.message : 'Could not join conversation' } };
    }
  }

  @SubscribeMessage('conversation:leave')
  async leaveConversation(@ConnectedSocket() client: Socket, @MessageBody() payload: { conversationId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.conversationId) return;
      await this.messaging.getConversation(user, payload.conversationId);
      await client.leave(conversationRoom(payload.conversationId));
    } catch {
      // A stale conversation route can be left without affecting the socket.
    }
  }

  @SubscribeMessage('organization:community:join')
  async joinOrganizationCommunity(@ConnectedSocket() client: Socket, @MessageBody() payload: { organizationId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.organizationId || !(await this.community.getMembership(payload.organizationId, user)).isMember) throw new Error('Join this organization community first');
      await client.join(organizationCommunityRoom(payload.organizationId));
      return { event: 'organization:community:joined', data: { organizationId: payload.organizationId } };
    } catch (error) {
      return { event: 'organization:community:error', data: { message: error instanceof Error ? error.message : 'Could not join this community chat' } };
    }
  }

  @SubscribeMessage('organization:community:leave')
  leaveOrganizationCommunity(@ConnectedSocket() client: Socket, @MessageBody() payload: { organizationId?: string }) {
    if (payload?.organizationId) void client.leave(organizationCommunityRoom(payload.organizationId));
  }

  @SubscribeMessage('organization:community:message:send')
  async sendOrganizationCommunityMessage(@ConnectedSocket() client: Socket, @MessageBody() payload: { organizationId?: string; body?: string; requestId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.organizationId || !payload.body) throw new Error('Message content is required');
      const message = await this.community.createMessage(payload.organizationId, user, payload.body);
      this.server.to(organizationCommunityRoom(payload.organizationId)).emit('organization:community:message:new', message);
      client.emit('organization:community:message:sent', { requestId: payload.requestId, message });
    } catch (error) {
      client.emit('organization:community:error', { requestId: payload?.requestId, message: error instanceof Error ? error.message : 'Could not send the message' });
    }
  }

  @SubscribeMessage('organization:community:message:pin')
  async pinOrganizationCommunityMessage(@ConnectedSocket() client: Socket, @MessageBody() payload: { organizationId?: string; messageId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.organizationId || !payload.messageId) throw new Error('Message is required');
      const message = await this.community.pinMessage(payload.organizationId, payload.messageId, user);
      this.server.to(organizationCommunityRoom(payload.organizationId)).emit('organization:community:message:pinned', message);
    } catch (error) {
      client.emit('organization:community:error', { message: error instanceof Error ? error.message : 'Could not update the pinned message' });
    }
  }

  @SubscribeMessage('organization:community:member:remove')
  async removeOrganizationCommunityMember(@ConnectedSocket() client: Socket, @MessageBody() payload: { organizationId?: string; userId?: string }) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.organizationId || !payload.userId) throw new Error('Member is required');
      const removed = await this.community.removeMember(payload.organizationId, payload.userId, user);
      const room = organizationCommunityRoom(payload.organizationId);
      const sockets = await this.server.in(room).fetchSockets();
      for (const socket of sockets) {
        if ((socket.data.user as AuthenticatedUser | undefined)?.id === payload.userId) {
          await socket.leave(room);
          socket.emit('organization:community:removed', { organizationId: payload.organizationId });
        }
      }
      this.server.to(room).emit('organization:community:member:removed', removed);
    } catch (error) {
      client.emit('organization:community:error', { message: error instanceof Error ? error.message : 'Could not remove this member' });
    }
  }

  @SubscribeMessage('message:send')
  async sendMessage(@ConnectedSocket() client: Socket, @MessageBody() payload: MessageEventData) {
    try {
      const user = client.data.user as AuthenticatedUser;
      if (!payload?.conversationId || !payload.body) throw new Error('Message content is required');
      const message = await this.messaging.sendMessage(user, payload.conversationId, payload.body);
      const recipientId = await this.messaging.getOtherParticipantId(user, payload.conversationId);
      this.server.to(conversationRoom(payload.conversationId)).emit('message:new', message);
      client.emit('message:sent', { requestId: payload.requestId, message });
      const notification = { id: message.id, title: `New message from ${user.name}`, body: 'You have a new private message. Open HelpConnect to read it.', url: `/messages/${payload.conversationId}`, createdAt: message.createdAt };
      this.server.to(userRoom(recipientId)).emit('notification:new', notification);
      void this.push.sendToUser(recipientId, { url: notification.url }).catch(() => undefined);
    } catch (error) {
      client.emit('message:error', { requestId: payload?.requestId, message: error instanceof Error ? error.message : 'Could not send the message' });
    }
  }

  @SubscribeMessage('call:invite')
  async inviteToCall(@ConnectedSocket() client: Socket, @MessageBody() payload: CallInviteData) {
    const user = client.data.user as AuthenticatedUser;
    try {
      if (!payload?.conversationId || !payload.callId || payload.callId.length > 100 || !['audio', 'video'].includes(payload.mediaType ?? '') || payload.offer?.type !== 'offer' || !payload.offer.sdp || payload.offer.sdp.length > 32_000) throw new Error('A valid audio or video call offer is required');
      const recipientId = await this.messaging.getOtherParticipantId(user, payload.conversationId);
      if (this.callsByUser.has(user.id) || this.callsByUser.has(recipientId)) throw new Error('One of the participants is already on a call');
      const callSocketIds = this.callSocketsByUser.get(recipientId);
      const callSockets = callSocketIds
        ? [...callSocketIds].map((socketId) => this.server.sockets.sockets.get(socketId)).filter((socket): socket is Socket => Boolean(socket?.connected))
        : [];
      const recipientSockets = await this.server.in(userRoom(recipientId)).fetchSockets();
      const recipientSocket = callSockets[0] ?? recipientSockets.find((socket) => socket.rooms.has(conversationRoom(payload.conversationId!))) ?? recipientSockets[0];
      if (!recipientSocket) throw new Error('The other person must be online to receive a call');
      let historySaved = false;
      try {
        await this.prisma.callHistory.create({ data: { callId: payload.callId, conversationId: payload.conversationId, callerId: user.id, recipientId, mediaType: payload.mediaType! } });
        historySaved = true;
      } catch {
        // A history write must not prevent the live call from starting.
      }
      const call: CallSession = { callId: payload.callId, conversationId: payload.conversationId, callerId: user.id, recipientId, callerSocketId: client.id, recipientSocketId: recipientSocket.id, mediaType: payload.mediaType!, state: 'ringing', historySaved };
      call.timer = setTimeout(() => { void this.finishCall(call, 'NO_ANSWER'); }, 30_000);
      this.calls.set(call.callId, call);
      this.callsByUser.set(user.id, call.callId);
      this.callsByUser.set(recipientId, call.callId);
      const incomingEvent = {
        callId: call.callId,
        conversationId: call.conversationId,
        mediaType: call.mediaType,
        caller: { id: user.id, name: user.name },
        offer: payload.offer,
      };
      const recipientSocketIds = new Set([...callSockets.map((socket) => socket.id), ...recipientSockets.map((socket) => socket.id)]);
      for (const socketId of recipientSocketIds) this.server.to(socketId).emit('call:incoming', incomingEvent);
    } catch (error) {
      client.emit('call:error', { callId: payload?.callId, message: error instanceof Error ? error.message : 'Could not start the call' });
    }
  }

  @SubscribeMessage('call:accept')
  async acceptCall(@ConnectedSocket() client: Socket, @MessageBody() payload: CallData) {
    const user = client.data.user as AuthenticatedUser;
    const call = payload?.callId ? this.calls.get(payload.callId) : undefined;
    if (!call || call.state !== 'ringing' || call.recipientId !== user.id) return client.emit('call:error', { callId: payload?.callId, message: 'This call is no longer available' });
    call.recipientSocketId = client.id;
    if (call.timer) clearTimeout(call.timer);
    call.timer = undefined;
    call.state = 'active';
    if (call.historySaved) {
      try {
        await this.prisma.callHistory.update({ where: { callId: call.callId }, data: { state: 'active', answeredAt: new Date() } });
      } catch {
        call.historySaved = false;
      }
    }
    this.server.to(call.callerSocketId).emit('call:accepted', { callId: call.callId });
    this.server.to(call.recipientSocketId).emit('call:accepted', { callId: call.callId });
  }

  @SubscribeMessage('call:reject')
  async rejectCall(@ConnectedSocket() client: Socket, @MessageBody() payload: CallData) {
    const user = client.data.user as AuthenticatedUser;
    const call = payload?.callId ? this.calls.get(payload.callId) : undefined;
    if (!call || call.recipientId !== user.id) return;
    await this.finishCall(call, 'DECLINED');
  }

  @SubscribeMessage('call:signal')
  async relayCallSignal(@ConnectedSocket() client: Socket, @MessageBody() payload: CallData) {
    const user = client.data.user as AuthenticatedUser;
    const call = payload?.callId ? this.calls.get(payload.callId) : undefined;
    const isCaller = Boolean(call && call.callerId === user.id && call.callerSocketId === client.id);
    const isRecipient = Boolean(call && call.recipientId === user.id && call.recipientSocketId === client.id);
    if (!call || call.state !== 'active' || (!isCaller && !isRecipient)) return;
    if (!payload.description && !payload.candidate) return;
    if (payload.description && (!payload.description.type || !payload.description.sdp || payload.description.sdp.length > 32_000)) return;
    if (payload.candidate && (typeof payload.candidate.candidate !== 'string' || payload.candidate.candidate.length > 4_096)) return;
    const recipientSocketId = isCaller ? call.recipientSocketId : call.callerSocketId;
    this.server.to(recipientSocketId).emit('call:signal', {
      callId: call.callId,
      ...(payload.description ? { description: payload.description } : {}),
      ...(payload.candidate ? { candidate: payload.candidate } : {}),
    });
  }

  @SubscribeMessage('call:end')
  async endCall(@ConnectedSocket() client: Socket, @MessageBody() payload: CallData) {
    const user = client.data.user as AuthenticatedUser;
    const call = payload?.callId ? this.calls.get(payload.callId) : undefined;
    if (!call || !((call.callerId === user.id && call.callerSocketId === client.id) || call.recipientId === user.id)) return;
    await this.finishCall(call, 'ENDED');
  }

  handleDisconnect(client: Socket) {
    this.systemMetricsSubscribers.delete(client.id);
    const user = client.data.user as AuthenticatedUser | undefined;
    if (user) {
      const socketIds = this.callSocketsByUser.get(user.id);
      socketIds?.delete(client.id);
      if (!socketIds?.size) this.callSocketsByUser.delete(user.id);
    }
    const callId = user ? this.callsByUser.get(user.id) : undefined;
    const call = callId ? this.calls.get(callId) : undefined;
    if (call && (call.callerSocketId === client.id || call.recipientSocketId === client.id)) void this.finishCall(call, 'DISCONNECTED');
  }

  private async finishCall(call: CallSession, reason: 'NO_ANSWER' | 'DECLINED' | 'ENDED' | 'DISCONNECTED') {
    if (!this.calls.has(call.callId)) return;
    if (call.timer) clearTimeout(call.timer);
    this.calls.delete(call.callId);
    this.callsByUser.delete(call.callerId);
    this.callsByUser.delete(call.recipientId);
    let history: { callId: string; conversationId: string; callerId: string; recipientId: string; mediaType: string; state: string; startedAt: Date; answeredAt: Date | null; endedAt: Date | null; endReason: string | null } | null = null;
    try {
      if (!call.historySaved) throw new Error('Call history was not saved');
      history = await this.prisma.callHistory.update({
        where: { callId: call.callId },
        data: { state: reason === 'ENDED' ? 'completed' : reason === 'NO_ANSWER' ? 'missed' : reason.toLowerCase(), endedAt: new Date(), endReason: reason },
      });
    } catch {
      history = null;
    }
    const event = { callId: call.callId, reason };
    this.server.to(call.callerSocketId).emit('call:ended', event);
    this.server.to(userRoom(call.recipientId)).emit('call:ended', event);
    if (history) this.server.to(conversationRoom(call.conversationId)).emit('call:history', history);
  }
}
