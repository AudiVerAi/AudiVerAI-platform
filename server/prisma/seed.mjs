import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../dist/generated/prisma/client.js';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not configured');
}

const url = new URL(databaseUrl);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: decodeURIComponent(url.pathname.slice(1)),
  connectionLimit: 2,
});

const prisma = new PrismaClient({ adapter });

const permissions = [
  ['organization.read', 'View organization details'],
  ['organization.update', 'Update organization details'],
  ['users.read', 'View organization users'],
  ['users.invite', 'Invite users to the organization'],
  ['users.update', 'Update organization user details'],
  ['users.suspend', 'Suspend organization users'],
  ['users.assign_role', 'Assign roles to organization users'],
  ['roles.read', 'View available organization roles'],
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const adminRole = await tx.role.findUnique({
      where: { name: 'Organization Admin' },
    });

    if (!adminRole) {
      throw new Error('Organization Admin role not found');
    }

    const savedPermissions = [];

    for (const [code, description] of permissions) {
      const permission = await tx.permission.upsert({
        where: { code },
        update: { description },
        create: { code, description },
      });

      savedPermissions.push(permission);
    }

    for (const permission of savedPermissions) {
      await tx.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: adminRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      });
    }

    console.log(`Permissions created or verified: ${savedPermissions.length}`);
    console.log(`Role mappings created or verified: ${savedPermissions.length}`);
    console.log('Assigned to: Organization Admin');
  });
}

main()
  .catch((error) => {
    console.error('Permission seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
