import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { Prisma, UserRole } from '../../generated/prisma-realtime/client.js';
import { PrismaService } from '../../database/prisma.service.js';
import { BootstrapAdminDto, LoginDto, RegisterDto } from './dto/auth.dto.js';
import { RealtimeNotificationsService } from '../realtime-notifications.service.js';
import { composeLocation } from '../locations.dto.js';

const SESSION_DAYS = 30;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: RealtimeNotificationsService) {}

  async register(dto: RegisterDto) {
    if (dto.role === UserRole.ADMIN) throw new ForbiddenException('Admin accounts cannot be created through public registration');
    if (Buffer.byteLength(dto.password, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
    }
    const email = dto.email.trim().toLowerCase();
    const password = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.prisma.user.create({
        data: {
          name: dto.name.trim(),
          email,
          password,
          phone: dto.phone?.trim() || null,
          location: composeLocation(dto),
          division: dto.division.trim(),
          district: dto.district.trim(),
          upazila: dto.upazila.trim(),
          role: dto.role ?? UserRole.USER,
        },
      });
      const session = await this.createSession(user);
      this.notifications.notifyAdmins({
        id: user.id,
        type: 'USER_REGISTERED',
        title: 'New account registered',
        message: `${user.name} joined as ${user.role.toLowerCase().replaceAll('_', ' ')}.`,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
        url: '/admin/users',
      });
      return session;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async bootstrapAdmin(dto: BootstrapAdminDto, suppliedToken?: string) {
    const expectedToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
    if (!expectedToken || !suppliedToken) throw new ForbiddenException('Admin bootstrap is not enabled');
    const expected = Buffer.from(expectedToken);
    const supplied = Buffer.from(suppliedToken);
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) throw new ForbiddenException('Invalid admin bootstrap token');
    if (Buffer.byteLength(dto.password, 'utf8') > 72) throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
    if (await this.prisma.user.count({ where: { role: UserRole.ADMIN } })) throw new ConflictException('An admin account already exists');
    try {
      const user = await this.prisma.user.create({ data: { name: dto.name.trim(), email: dto.email.trim().toLowerCase(), password: await bcrypt.hash(dto.password, 12), role: UserRole.ADMIN } });
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('An account with this email already exists');
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.createSession(user);
  }

  async logout(token: string) {
    const tokenHash = createHash('sha256').update(token).digest('hex');
    await this.prisma.authSession.deleteMany({ where: { tokenHash } });
    return { signedOut: true };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    if (Buffer.byteLength(newPassword, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    await this.prisma.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(newPassword, 12) } });
    await this.prisma.authSession.deleteMany({ where: { userId } });
    return { passwordChanged: true };
  }

  private async createSession(user: { id: string; name: string; email: string; role: UserRole }) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await this.prisma.authSession.create({
      data: { tokenHash: createHash('sha256').update(token).digest('hex'), userId: user.id, expiresAt },
    });
    return { token, expiresAt, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }
}

