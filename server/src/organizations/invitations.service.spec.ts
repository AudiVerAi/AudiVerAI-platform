import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InvitationsService } from './invitations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

vi.mock('bcrypt', () => ({
  hash: vi.fn(),
}));

describe('InvitationsService', () => {
  let service: InvitationsService;

  const tx = {
    invitation: {
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    user: {
      create: vi.fn(),
    },
    userRole: {
      create: vi.fn(),
    },
  };

  const prisma = {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
    },
    role: {
      findUnique: vi.fn(),
    },
    invitation: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const config = {
    get: vi.fn(),
  };

  const organizationId = 'org_test_001';
  const inviterId = 'user_admin_001';

  beforeEach(() => {
    vi.clearAllMocks();

    config.get.mockImplementation((key: string) => {
      if (key === 'INVITATION_TTL_HOURS') return 48;
      if (key === 'NODE_ENV') return 'test';
      return undefined;
    });

    prisma.$transaction.mockImplementation(
      async (callback: (client: typeof tx) => unknown) =>
        callback(tx),
    );

    service = new InvitationsService(
      prisma as unknown as PrismaService,
      config as unknown as ConfigService,
    );
  });

  describe('createInvitation', () => {
    it('should create an invitation with a normalized email', async () => {
      prisma.user.findFirst.mockResolvedValue({ id: inviterId });
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.role.findUnique.mockResolvedValue({
        id: 'role_auditor',
        name: 'Auditor',
      });

      tx.invitation.updateMany.mockResolvedValue({ count: 0 });
      tx.invitation.create.mockImplementation(
        async ({ data }) => ({
          id: 'invitation_001',
          email: data.email,
          expiresAt: data.expiresAt,
          createdAt: new Date(),
          role: { name: 'Auditor' },
        }),
      );

      const result = await service.createInvitation(
        organizationId,
        inviterId,
        {
          email: '  AUDITOR@EXAMPLE.COM ',
          roleName: 'Auditor',
        },
      );

      expect(tx.invitation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'auditor@example.com',
            organizationId,
            invitedByUserId: inviterId,
            roleId: 'role_auditor',
            tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
          }),
        }),
      );

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('invitation.id', 'invitation_001');
    });

    it('should reject an inactive or unauthorized inviter', async () => {
      prisma.user.findFirst.mockResolvedValue(null);

      await expect(
        service.createInvitation(organizationId, inviterId, {
          email: 'auditor@example.com',
          roleName: 'Auditor',
        }),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an email that already belongs to a user', async () => {
      prisma.user.findFirst.mockResolvedValue({ id: inviterId });
      prisma.user.findUnique.mockResolvedValue({ id: 'existing_user' });

      await expect(
        service.createInvitation(organizationId, inviterId, {
          email: 'existing@example.com',
          roleName: 'Auditor',
        }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('should reject roles other than Auditor and Reviewer', async () => {
      prisma.user.findFirst.mockResolvedValue({ id: inviterId });
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.role.findUnique.mockResolvedValue({
        id: 'role_admin',
        name: 'Organization Admin',
      });

      await expect(
        service.createInvitation(organizationId, inviterId, {
          email: 'new@example.com',
          roleName: 'Organization Admin',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('should not return the invitation token in production', async () => {
      config.get.mockImplementation((key: string) => {
        if (key === 'INVITATION_TTL_HOURS') return 48;
        if (key === 'NODE_ENV') return 'production';
        return undefined;
      });

      prisma.user.findFirst.mockResolvedValue({ id: inviterId });
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.role.findUnique.mockResolvedValue({
        id: 'role_reviewer',
        name: 'Reviewer',
      });

      tx.invitation.updateMany.mockResolvedValue({ count: 0 });
      tx.invitation.create.mockResolvedValue({
        id: 'invitation_002',
        email: 'reviewer@example.com',
        expiresAt: new Date(),
        createdAt: new Date(),
        role: { name: 'Reviewer' },
      });

      const result = await service.createInvitation(
        organizationId,
        inviterId,
        {
          email: 'reviewer@example.com',
          roleName: 'Reviewer',
        },
      );

      expect(result).not.toHaveProperty('token');
    });

    it('should reject an invalid invitation expiry configuration', async () => {
      config.get.mockImplementation((key: string) => {
        if (key === 'INVITATION_TTL_HOURS') return 0;
        if (key === 'NODE_ENV') return 'test';
        return undefined;
      });

      prisma.user.findFirst.mockResolvedValue({ id: inviterId });
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.role.findUnique.mockResolvedValue({
        id: 'role_auditor',
        name: 'Auditor',
      });

      await expect(
        service.createInvitation(organizationId, inviterId, {
          email: 'new@example.com',
          roleName: 'Auditor',
        }),
      ).rejects.toBeInstanceOf(InternalServerErrorException);
    });
  });

  describe('listInvitations', () => {
    it('should calculate invitation statuses', async () => {
      prisma.invitation.findMany.mockResolvedValue([
        {
          id: 'pending',
          expiresAt: new Date(Date.now() + 60_000),
          acceptedAt: null,
          revokedAt: null,
        },
        {
          id: 'accepted',
          expiresAt: new Date(Date.now() + 60_000),
          acceptedAt: new Date(),
          revokedAt: null,
        },
        {
          id: 'revoked',
          expiresAt: new Date(Date.now() + 60_000),
          acceptedAt: null,
          revokedAt: new Date(),
        },
        {
          id: 'expired',
          expiresAt: new Date(Date.now() - 60_000),
          acceptedAt: null,
          revokedAt: null,
        },
      ]);

      const result = await service.listInvitations(organizationId);

      expect(result.map((item) => item.status)).toEqual([
        'PENDING',
        'ACCEPTED',
        'REVOKED',
        'EXPIRED',
      ]);

      expect(prisma.invitation.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { organizationId },
        }),
      );
    });
  });

  describe('revokeInvitation', () => {
    it('should revoke a pending invitation within the organization', async () => {
      prisma.invitation.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.revokeInvitation(
        organizationId,
        'invitation_001',
      );

      expect(result).toEqual({ message: 'Invitation revoked' });
      expect(prisma.invitation.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'invitation_001',
            organizationId,
            acceptedAt: null,
            revokedAt: null,
          },
        }),
      );
    });

    it('should reject an invitation that cannot be revoked', async () => {
      prisma.invitation.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.revokeInvitation(organizationId, 'missing'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('acceptInvitation', () => {
    const dto = {
      token: 'a'.repeat(64),
      name: '  Test Auditor  ',
      email: '  AUDITOR@EXAMPLE.COM ',
      password: 'StrongTestPassword123!',
    };

    const invitation = {
      id: 'invitation_001',
      email: 'auditor@example.com',
      organizationId,
      roleId: 'role_auditor',
      acceptedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      organization: { status: 'ACTIVE' },
    };

    it('should create an active user and assign the invited role', async () => {
      prisma.invitation.findUnique.mockResolvedValue(invitation);
      prisma.user.findUnique.mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);

      tx.invitation.updateMany.mockResolvedValue({ count: 1 });
      tx.user.create.mockResolvedValue({
        id: 'user_auditor_001',
        organizationId,
        name: 'Test Auditor',
        email: 'auditor@example.com',
      });
      tx.userRole.create.mockResolvedValue({});

      const result = await service.acceptInvitation(dto);

      expect(tx.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            organizationId,
            name: 'Test Auditor',
            email: 'auditor@example.com',
            passwordHash: 'hashed-password',
            status: 'ACTIVE',
          }),
        }),
      );

      expect(tx.userRole.create).toHaveBeenCalledWith({
        data: {
          userId: 'user_auditor_001',
          roleId: 'role_auditor',
        },
      });

      expect(result.user.email).toBe('auditor@example.com');
    });

    it('should reject an invalid invitation', async () => {
      prisma.invitation.findUnique.mockResolvedValue(null);

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an invitation belonging to another email', async () => {
      prisma.invitation.findUnique.mockResolvedValue({
        ...invitation,
        email: 'different@example.com',
      });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an expired invitation', async () => {
      prisma.invitation.findUnique.mockResolvedValue({
        ...invitation,
        expiresAt: new Date(Date.now() - 60_000),
      });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an invitation for an inactive organization', async () => {
      prisma.invitation.findUnique.mockResolvedValue({
        ...invitation,
        organization: { status: 'SUSPENDED' },
      });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an invitation that has already been accepted', async () => {
      prisma.invitation.findUnique.mockResolvedValue({
        ...invitation,
        acceptedAt: new Date(),
      });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an invitation that has been revoked', async () => {
      prisma.invitation.findUnique.mockResolvedValue({
        ...invitation,
        revokedAt: new Date(),
      });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('should reject an email that already belongs to a user', async () => {
      prisma.invitation.findUnique.mockResolvedValue(invitation);
      prisma.user.findUnique.mockResolvedValue({ id: 'existing_user' });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('should reject passwords exceeding 72 UTF-8 bytes', async () => {
      await expect(
        service.acceptInvitation({
          ...dto,
          password: 'é'.repeat(37),
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.invitation.findUnique).not.toHaveBeenCalled();
    });

    it('should reject an invitation that another request has already claimed', async () => {
      prisma.invitation.findUnique.mockResolvedValue(invitation);
      prisma.user.findUnique.mockResolvedValue(null);
      vi.mocked(bcrypt.hash).mockResolvedValue('hashed-password' as never);
      tx.invitation.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.acceptInvitation(dto),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(tx.user.create).not.toHaveBeenCalled();
    });
  });
});
