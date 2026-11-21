import { ForbiddenException, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PermissionsGuard } from './permissions.guard.js';
import { REQUIRED_PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';
import { PrismaService } from '../../prisma/prisma.service.js';

describe('PermissionsGuard', () => {
  let guard: PermissionsGuard;

  const reflector = {
    getAllAndOverride: vi.fn(),
  };

  const prisma = {
    userRole: {
      findMany: vi.fn(),
    },
  };

  const user = {
    userId: 'user_test_001',
    organizationId: 'org_test_001',
    email: 'admin@example.com',
  };

  const createContext = (requestUser?: typeof user): ExecutionContext =>
    ({
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: requestUser }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    vi.clearAllMocks();

    guard = new PermissionsGuard(
      reflector as unknown as Reflector,
      prisma as unknown as PrismaService,
    );
  });

  it('should allow access when no permissions are required', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    await expect(guard.canActivate(createContext())).resolves.toBe(true);

    expect(prisma.userRole.findMany).not.toHaveBeenCalled();
  });

  it('should allow access when the user has all required permissions', async () => {
    reflector.getAllAndOverride.mockReturnValue([
      'organization.read',
      'users.read',
    ]);

    prisma.userRole.findMany.mockResolvedValue([
      {
        role: {
          rolePermissions: [
            { permission: { code: 'organization.read' } },
            { permission: { code: 'users.read' } },
          ],
        },
      },
    ]);

    await expect(guard.canActivate(createContext(user))).resolves.toBe(true);

    expect(prisma.userRole.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: user.userId,
          user: { organizationId: user.organizationId },
        },
      }),
    );
  });

  it('should deny access when the user is missing a required permission', async () => {
    reflector.getAllAndOverride.mockReturnValue([
      'organization.read',
      'users.suspend',
    ]);

    prisma.userRole.findMany.mockResolvedValue([
      {
        role: {
          rolePermissions: [
            { permission: { code: 'organization.read' } },
          ],
        },
      },
    ]);

    await expect(
      guard.canActivate(createContext(user)),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should deny access when authenticated user context is missing', async () => {
    reflector.getAllAndOverride.mockReturnValue(['organization.read']);

    await expect(
      guard.canActivate(createContext()),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.userRole.findMany).not.toHaveBeenCalled();
  });

  it('should allow access when an empty permission list is configured', async () => {
    reflector.getAllAndOverride.mockReturnValue([]);

    await expect(guard.canActivate(createContext())).resolves.toBe(true);

    expect(prisma.userRole.findMany).not.toHaveBeenCalled();
  });

  it('should request permission metadata from the handler and controller', async () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    const context = createContext();
    await guard.canActivate(context);

    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(
      REQUIRED_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
  });
});
