import { Injectable } from '@nestjs/common';
import type { Server } from 'socket.io';

export type AdminNotification = {
  id: string;
  type: 'USER_REGISTERED';
  title: string;
  message: string;
  role: string;
  createdAt: string;
  url: '/admin/users';
};

@Injectable()
export class RealtimeNotificationsService {
  private server?: Server;

  attach(server: Server) {
    this.server = server;
  }

  notifyAdmins(notification: AdminNotification) {
    this.server?.to('admins').emit('admin:notification', notification);
  }

  notifyUser(userId: string, notification: { id: string; title: string; message: string; url: string; createdAt: string }) {
    this.server?.to(`user:${userId}`).emit('notification:new', notification);
  }
}
