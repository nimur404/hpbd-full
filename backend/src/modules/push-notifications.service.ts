import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import webPush from 'web-push';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class PushNotificationsService {
  private readonly publicKey?: string;
  private readonly configured: boolean;

  constructor(private readonly prisma: PrismaService, config: ConfigService) {
    this.publicKey = config.get<string>('VAPID_PUBLIC_KEY');
    const privateKey = config.get<string>('VAPID_PRIVATE_KEY');
    const subject = config.get<string>('VAPID_SUBJECT');
    this.configured = Boolean(this.publicKey && privateKey && subject);
    if (this.configured) webPush.setVapidDetails(subject!, this.publicKey!, privateKey!);
  }

  getPublicKey() { return this.configured ? this.publicKey : null; }

  async saveSubscription(userId: string, subscription: { endpoint: string; keys: { p256dh: string; auth: string } }) {
    return this.prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      create: { userId, endpoint: subscription.endpoint, p256dh: subscription.keys.p256dh, auth: subscription.keys.auth },
      update: { p256dh: subscription.keys.p256dh, auth: subscription.keys.auth },
      select: { id: true },
    });
  }

  async removeSubscription(userId: string, endpoint: string) {
    await this.prisma.pushSubscription.deleteMany({ where: { userId, endpoint } });
    return { removed: true };
  }

  async sendToUser(userId: string, notification: { url: string }) {
    if (!this.configured) return;
    const subscriptions = await this.prisma.pushSubscription.findMany({ where: { userId } });
    await Promise.all(subscriptions.map(async (subscription) => {
      try {
        await webPush.sendNotification({ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } }, JSON.stringify({ title: 'New HelpConnect message', body: 'You have a new private message. Open HelpConnect to read it.', url: notification.url }), { TTL: 60 * 60, urgency: 'high' });
      } catch (error) {
        const statusCode = (error as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) await this.prisma.pushSubscription.delete({ where: { id: subscription.id } });
      }
    }));
  }
}
