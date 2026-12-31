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
  ['audit_programmes.read', 'View audit programmes'],
  ['audit_programmes.create', 'Create audit programmes'],
  ['audit_programmes.update', 'Update audit programmes'],
  ['audits.read', 'View audits'],
  ['audits.create', 'Create audits'],
  ['audits.update', 'Update audits'],
  ['audits.assign', 'Assign audit participants'],
  ['functions.view', 'View organization functions'],
  ['functions.create', 'Create organization functions'],
  ['functions.update', 'Update organization functions'],
  ['functions.change_status', 'Activate or deactivate organization functions'],
  ['functions.assign_representatives', 'Assign Function representatives'],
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

    const viewPermission = savedPermissions.find(
      (permission) => permission.code === 'functions.view',
    );
    for (const roleName of ['Auditor', 'Reviewer']) {
      const role = await tx.role.findUnique({ where: { name: roleName } });
      if (!role) {
        throw new Error(`${roleName} role not found; no role records were created`);
      }
      const mutationPermissions = savedPermissions
        .filter((permission) =>
          ['functions.create', 'functions.update', 'functions.change_status', 'functions.assign_representatives']
            .includes(permission.code),
        )
        .map((permission) => permission.id);
      await tx.rolePermission.deleteMany({
        where: {
          roleId: role.id,
          permissionId: { in: mutationPermissions },
        },
      });
      await tx.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: viewPermission.id,
          },
        },
        update: {},
        create: { roleId: role.id, permissionId: viewPermission.id },
      });
    }

    console.log(`Permissions created or verified: ${savedPermissions.length}`);
    console.log(`Role mappings created or verified: ${savedPermissions.length}`);
    console.log('Organization Admin: all seeded permissions');
    console.log('Auditor, Reviewer: functions.view');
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
