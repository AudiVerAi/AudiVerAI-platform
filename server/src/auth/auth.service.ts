import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateReferenceCode } from '../common/reference-code.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private validatePasswordBytes(password: string): void {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException(
        'Password must not exceed 72 UTF-8 bytes',
      );
    }
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async createSession(user: {
    id: string;
    organizationId: string;
    email: string;
  }) {
    const refreshToken = randomBytes(48).toString('hex');
    const refreshDays = Number(
      this.configService.get('JWT_REFRESH_TTL_DAYS') ?? 7,
    );

    if (!Number.isInteger(refreshDays) || refreshDays < 1) {
      throw new InternalServerErrorException(
        'Invalid refresh-token expiry configuration',
      );
    }

    const expiresAt = new Date(
      Date.now() + refreshDays * 24 * 60 * 60 * 1000,
    );

    await this.prisma.authSession.create({
      data: {
        userId: user.id,
        refreshTokenHash: this.hashRefreshToken(refreshToken),
        expiresAt,
      },
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      organizationId: user.organizationId,
      email: user.email,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get('JWT_ACCESS_TTL') ?? '15m',
    };
  }

  async register(dto: RegisterDto) {
    this.validatePasswordBytes(dto.password);
    const email = dto.email.trim().toLowerCase();
    const slug = dto.organizationSlug.trim().toLowerCase();

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const organizationReferenceCode = await generateReferenceCode(tx, 'ORG');

        const organization = await tx.organization.create({
          data: {
            referenceCode: organizationReferenceCode,
            name: dto.organizationName.trim(),
            slug,
          },
        });

        const role = await tx.role.findUnique({
          where: { name: 'Organization Admin' },
        });

        if (!role) {
          throw new InternalServerErrorException(
            'Organization Admin role has not been seeded',
          );
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const userReferenceCode = await generateReferenceCode(tx, 'USR');

        const newUser = await tx.user.create({
          data: {
            referenceCode: userReferenceCode,
            organizationId: organization.id,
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
            roleId: role.id,
          },
        });

        return newUser;
      });

      const tokens = await this.createSession(user);

      return {
        message: 'Registration successful',
        user,
        ...tokens,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Email or organization slug is already registered',
        );
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    this.validatePasswordBytes(dto.password);
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        referenceCode: true,
        organizationId: true,
        name: true,
        email: true,
        passwordHash: true,
        status: true,
      },
    });

    if (
      !user ||
      user.status !== 'ACTIVE' ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.createSession(user);

    return {
      message: 'Login successful',
      user: {
        id: user.id,
        organizationId: user.organizationId,
        name: user.name,
        email: user.email,
      },
      ...tokens,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        referenceCode: true,
        name: true,
        email: true,
        status: true,
        organization: {
          select: {
            id: true,
            referenceCode: true,
            name: true,
            slug: true,
            status: true,
          },
        },
        userRoles: {
          select: {
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user || user.status !== 'ACTIVE' ||
        user.organization.status !== 'ACTIVE') {
      throw new UnauthorizedException('User or organization is inactive');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      organization: user.organization,
      roles: user.userRoles.map((item) => item.role.name),
    };
  }
  async refresh(refreshToken: string) {
    if (!refreshToken || refreshToken.length !== 96) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = this.hashRefreshToken(refreshToken);

    const session = await this.prisma.authSession.findUnique({
      where: { refreshTokenHash: tokenHash },
      include: {
        user: {
          include: {
            organization: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.user.status !== 'ACTIVE' ||
      session.user.organization.status !== 'ACTIVE'
    ) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    const newRefreshToken = randomBytes(48).toString('hex');
    const refreshDays = Number(
      this.configService.get('JWT_REFRESH_TTL_DAYS') ?? 7,
    );

    if (!Number.isInteger(refreshDays) || refreshDays < 1) {
      throw new InternalServerErrorException(
        'Invalid refresh-token expiry configuration',
      );
    }

    const accessToken = await this.jwtService.signAsync({
      sub: session.user.id,
      organizationId: session.user.organizationId,
      email: session.user.email,
    });

    await this.prisma.$transaction(async (tx) => {
      const result = await tx.authSession.updateMany({
        where: {
          id: session.id,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { revokedAt: new Date() },
      });

      if (result.count !== 1) {
        throw new UnauthorizedException('Refresh token has already been used');
      }

      await tx.authSession.create({
        data: {
          userId: session.user.id,
          refreshTokenHash: this.hashRefreshToken(newRefreshToken),
          expiresAt: new Date(
            Date.now() + refreshDays * 24 * 60 * 60 * 1000,
          ),
        },
      });
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get('JWT_ACCESS_TTL') ?? '15m',
    };
  }
  async logout(refreshToken: string) {
    if (!refreshToken || refreshToken.length !== 96) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = this.hashRefreshToken(refreshToken);

    const result = await this.prisma.authSession.updateMany({
      where: {
        refreshTokenHash: tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: result.count === 1
        ? 'Logout successful'
        : 'Session already revoked or invalid',
    };
  }
}