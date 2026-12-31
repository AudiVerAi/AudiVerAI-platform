import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateReferenceCode } from '../common/reference-code.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';

@Injectable()
export class InvitationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private getExpiryDate(): Date {
    const hours = Number(
      this.configService.get('INVITATION_TTL_HOURS') ?? 48,
    );

    if (!Number.isInteger(hours) || hours < 1 || hours > 168) {
      throw new InternalServerErrorException(
        'Invitation expiry configuration must be between 1 and 168 hours',
      );
    }

    return new Date(Date.now() + hours * 60 * 60 * 1000);
  }

  private validatePasswordBytes(password: string): void {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password must not exceed 72 UTF-8 bytes',
      );
    }
  }

  async createInvitation(
    organizationId: string,
    invitedByUserId: string,
    dto: CreateInvitationDto,
  ) {
    const email = dto.email.trim().toLowerCase();

    const inviter = await this.prisma.user.findFirst({
      where: {
        id: invitedByUserId,
        organizationId,
        status: 'ACTIVE',
        organization: { status: 'ACTIVE' },
      },
      select: { id: true },
    });

    if (!inviter) {
      throw new UnauthorizedException('Unable to create invitation');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException('Unable to invite this email address');
    }

    const role = await this.prisma.role.findUnique({
      where: { name: dto.roleName },
      select: { id: true, name: true },
    });

    if (!role || !['Auditor', 'Reviewer'].includes(role.name)) {
      throw new BadRequestException('Selected invitation role is unavailable');
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = this.getExpiryDate();

    const invitation = await this.prisma.$transaction(async (tx) => {
      await tx.invitation.updateMany({
        where: {
          organizationId,
          email,
          acceptedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });

      return tx.invitation.create({
        data: {
          organizationId,
          email,
          roleId: role.id,
          invitedByUserId,
          tokenHash: this.hashToken(token),
          expiresAt,
        },
        select: {
          id: true,
          email: true,
          expiresAt: true,
          createdAt: true,
          role: { select: { name: true } },
        },
      });
    });

    const result: Record<string, unknown> = {
      message: 'Invitation created',
      invitation,
    };

    if (this.configService.get('NODE_ENV') !== 'production') {
      result['token'] = token;
    }

    return result;
  }

  async listInvitations(organizationId: string) {
    const invitations = await this.prisma.invitation.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        expiresAt: true,
        acceptedAt: true,
        revokedAt: true,
        createdAt: true,
        role: { select: { name: true } },
        invitedBy: { select: { id: true, name: true } },
      },
    });

    const now = new Date();

    return invitations.map((invitation) => {
      let status = 'PENDING';

      if (invitation.acceptedAt) {
        status = 'ACCEPTED';
      } else if (invitation.revokedAt) {
        status = 'REVOKED';
      } else if (invitation.expiresAt <= now) {
        status = 'EXPIRED';
      }

      return { ...invitation, status };
    });
  }

  async revokeInvitation(organizationId: string, invitationId: string) {
    const result = await this.prisma.invitation.updateMany({
      where: {
        id: invitationId,
        organizationId,
        acceptedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });

    if (result.count !== 1) {
      throw new NotFoundException(
        'Pending invitation not found',
      );
    }

    return { message: 'Invitation revoked' };
  }

  async acceptInvitation(dto: AcceptInvitationDto) {
    this.validatePasswordBytes(dto.password);

    const email = dto.email.trim().toLowerCase();
    const tokenHash = this.hashToken(dto.token);

    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash },
      include: { organization: true },
    });

    const now = new Date();

    if (
      !invitation ||
      invitation.email !== email ||
      invitation.acceptedAt ||
      invitation.revokedAt ||
      invitation.expiresAt <= now ||
      invitation.organization.status !== 'ACTIVE'
    ) {
      throw new UnauthorizedException(
        'Invitation is invalid or no longer available',
      );
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException(
        'Unable to accept this invitation',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const claimed = await tx.invitation.updateMany({
          where: {
            id: invitation.id,
            email,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: now },
          },
          data: { acceptedAt: now },
        });

        if (claimed.count !== 1) {
          throw new UnauthorizedException(
            'Invitation is invalid or no longer available',
          );
        }

        const userReferenceCode = await generateReferenceCode(tx, 'USR');

        const newUser = await tx.user.create({
          data: {
            referenceCode: userReferenceCode,
            organizationId: invitation.organizationId,
            name: dto.name.trim(),
            email,
            passwordHash,
            status: 'ACTIVE',
          },
          select: {
            id: true,
            referenceCode: true,
            organizationId: true,
            name: true,
            email: true,
          },
        });

        await tx.userRole.create({
          data: {
            userId: newUser.id,
            roleId: invitation.roleId,
          },
        });

        return newUser;
      });

      return {
        message: 'Invitation accepted. You can now sign in.',
        user,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Unable to accept this invitation',
        );
      }

      throw error;
    }
  }
}