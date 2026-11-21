import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OrganizationsService } from './organizations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('OrganizationsService', () => {
  let service: OrganizationsService;

  const prisma = {
    organization: {
      findUnique: vi.fn(),
    },
    user: {
      findMany: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new OrganizationsService(
      prisma as unknown as PrismaService,
    );
  });

  describe('listOrganizationUsers', () => {
    const organizationId = 'org_test_001';

    it('should query users only from the requested organization', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      await service.listOrganizationUsers(organizationId);

      expect(prisma.user.findMany).toHaveBeenCalledWith({
        where: { organizationId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          userRoles: {
            select: {
              role: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    });

    it('should return user details and assigned role names', async () => {
      const expectedUsers = [
        {
          id: 'user_test_001',
          name: 'Demo Admin',
          email: 'admin@example.com',
          status: 'ACTIVE',
          createdAt: new Date('2026-11-14T10:00:00.000Z'),
          updatedAt: new Date('2026-11-14T10:00:00.000Z'),
          userRoles: [
            {
              role: {
                id: 'role_org_admin',
                name: 'Organization Admin',
              },
            },
          ],
        },
      ];

      prisma.user.findMany.mockResolvedValue(expectedUsers);

      const result = await service.listOrganizationUsers(organizationId);

      expect(result).toEqual(expectedUsers);
      expect(result[0].userRoles[0].role.name).toBe('Organization Admin');
    });

    it('should exclude password hashes and authentication sessions from the query selection', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      await service.listOrganizationUsers(organizationId);

      const query = prisma.user.findMany.mock.calls[0][0];

      expect(query.select).not.toHaveProperty('passwordHash');
      expect(query.select).not.toHaveProperty('authSessions');
      expect(query.select).toHaveProperty('userRoles');
    });

    it('should return an empty list when no users exist', async () => {
      prisma.user.findMany.mockResolvedValue([]);

      const result = await service.listOrganizationUsers(organizationId);

      expect(result).toEqual([]);
    });
  });
});
