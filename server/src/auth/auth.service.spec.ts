import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

vi.mock('bcrypt', () => ({
  hash: vi.fn(),
  compare: vi.fn(),
}));

import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      findUnique: vi.fn(),
    },
    authSession: {
      create: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(
      async (callback: (tx: any) => Promise<unknown>) =>
        callback({
          authSession: {
            create: prisma.authSession.create,
            updateMany: prisma.authSession.updateMany,
          },
        }),
    ),
  };

  const jwtService = {
    signAsync: vi.fn(),
  };

  const configService = {
    get: vi.fn((key: string) => {
      if (key === 'JWT_REFRESH_TTL_DAYS') return 7;
      if (key === 'JWT_ACCESS_TTL') return '15m';
      return undefined;
    }),
  };

  const activeUser = {
    id: 'user_test_001',
    organizationId: 'org_test_001',
    name: 'Test Admin',
    email: 'admin@example.com',
    passwordHash: 'mock-password-hash',
    status: 'ACTIVE',
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
    );

    jwtService.signAsync.mockResolvedValue('mock-access-token');
    prisma.authSession.create.mockResolvedValue({});
  });

  describe('login', () => {
    it('should successfully log in an active user', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(true);

      const result = await service.login({
        email: ' ADMIN@EXAMPLE.COM ',
        password: 'ValidPassword123',
      });

      expect(result.message).toBe('Login successful');
      expect(result.user.email).toBe('admin@example.com');
      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toHaveLength(96);
      expect(prisma.authSession.create).toHaveBeenCalledOnce();
      expect(jwtService.signAsync).toHaveBeenCalledOnce();
    });

    it('should reject an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({
          email: 'unknown@example.com',
          password: 'ValidPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(prisma.authSession.create).not.toHaveBeenCalled();
    });

    it('should reject an incorrect password', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      vi.mocked(bcrypt.compare).mockResolvedValue(false);

      await expect(
        service.login({
          email: 'admin@example.com',
          password: 'WrongPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(prisma.authSession.create).not.toHaveBeenCalled();
    });

    it('should reject a suspended user', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...activeUser,
        status: 'SUSPENDED',
      });

      await expect(
        service.login({
          email: 'admin@example.com',
          password: 'ValidPassword123',
        }),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(prisma.authSession.create).not.toHaveBeenCalled();
    });

    it('should reject passwords exceeding 72 UTF-8 bytes', async () => {
      await expect(
        service.login({
          email: 'admin@example.com',
          password: 'ÃƒÆ’Ã‚Â©'.repeat(37),
        }),
      ).rejects.toThrow('Password must not exceed 72 UTF-8 bytes');

      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });
  });
  describe('getProfile', () => {
    it('should return the active user profile with organization and roles', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'user_test_001',
        name: 'Test Admin',
        email: 'admin@example.com',
        status: 'ACTIVE',
        organization: {
          id: 'org_test_001',
          name: 'Test Organization',
          slug: 'test-organization',
          status: 'ACTIVE',
        },
        userRoles: [
          { role: { name: 'Organization Admin' } },
        ],
      });

      const result = await service.getProfile('user_test_001');

      expect(result.name).toBe('Test Admin');
      expect(result.organization.status).toBe('ACTIVE');
      expect(result.roles).toContain('Organization Admin');
    });

    it('should reject a user belonging to a suspended organization', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'user_test_001',
        name: 'Test Admin',
        email: 'admin@example.com',
        status: 'ACTIVE',
        organization: {
          id: 'org_test_001',
          name: 'Test Organization',
          slug: 'test-organization',
          status: 'SUSPENDED',
        },
        userRoles: [],
      });

      await expect(
        service.getProfile('user_test_001'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
  describe('refresh', () => {
    const oldRefreshToken = 'a'.repeat(96);

    const validSession = {
      id: 'session_test_001',
      userId: 'user_test_001',
      refreshTokenHash: 'mock-hash',
      expiresAt: new Date(Date.now() + 86400000),
      revokedAt: null,
      user: {
        id: 'user_test_001',
        organizationId: 'org_test_001',
        email: 'admin@example.com',
        status: 'ACTIVE',
        organization: {
          status: 'ACTIVE',
        },
      },
    };

    it('should rotate a valid refresh token', async () => {
      prisma.authSession.findUnique.mockResolvedValue(validSession);
      prisma.authSession.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.refresh(oldRefreshToken);

      expect(result.accessToken).toBe('mock-access-token');
      expect(result.refreshToken).toHaveLength(96);
      expect(result.refreshToken).not.toBe(oldRefreshToken);
      expect(prisma.authSession.updateMany).toHaveBeenCalledOnce();
      expect(prisma.authSession.create).toHaveBeenCalledOnce();
    });

    it('should reject a refresh token that has already been used', async () => {
      prisma.authSession.findUnique.mockResolvedValue(validSession);
      prisma.authSession.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.refresh(oldRefreshToken),
      ).rejects.toThrow(UnauthorizedException);

      expect(prisma.authSession.create).not.toHaveBeenCalled();
    });

    it('should reject a malformed refresh token', async () => {
      await expect(
        service.refresh('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(prisma.authSession.findUnique).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should revoke an active refresh-token session', async () => {
      prisma.authSession.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.logout('a'.repeat(96));

      expect(result.message).toBe('Logout successful');
      expect(prisma.authSession.updateMany).toHaveBeenCalledOnce();
    });

    it('should reject a malformed refresh token', async () => {
      await expect(
        service.logout('invalid-token'),
      ).rejects.toThrow(UnauthorizedException);

      expect(prisma.authSession.updateMany).not.toHaveBeenCalled();
    });
  });
});