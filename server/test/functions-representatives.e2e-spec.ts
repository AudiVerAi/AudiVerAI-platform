import { randomUUID } from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// This suite is deliberately opt-in. Set DATABASE_URL and FM02_TEST_DATABASE_URL
// to the same disposable MySQL 8.4 database, set FM02_MYSQL_DISPOSABLE=1, and
// use a database name ending in _test. It never falls back to server/.env.
const testDatabaseUrl = process.env.FM02_TEST_DATABASE_URL;
let databaseName = '';
try {
  databaseName = testDatabaseUrl ? new URL(testDatabaseUrl).pathname.slice(1) : '';
} catch {
  databaseName = '';
}
const disposableTarget = Boolean(
  testDatabaseUrl &&
  process.env.FM02_MYSQL_DISPOSABLE === '1' &&
  process.env.DATABASE_URL === testDatabaseUrl &&
  /_test$/i.test(databaseName),
);

const mysqlSuite = disposableTarget ? describe : describe.skip;

mysqlSuite('Function representative MySQL 8.4 integration (disposable database only)', () => {
  let prisma: import('../src/prisma/prisma.service.js').PrismaService;
  let service: import('../src/functions/functions.service.js').FunctionsService;
  let organizationId: string;
  let functionId: string;
  let actorId: string;
  let userIds: string[];
  const assignmentService = () => service;

  beforeAll(async () => {
    if (!testDatabaseUrl) throw new Error('Disposable FM-02 database configuration is missing');
    process.env.DATABASE_URL = testDatabaseUrl;
    process.env.DOTENV_CONFIG_PATH = `${process.env.TEMP ?? 'C:/Temp'}/audiverai-no-dotenv`;
    const [{ PrismaService }, { FunctionsService }] = await Promise.all([
      import('../src/prisma/prisma.service.js'),
      import('../src/functions/functions.service.js'),
    ]);
    prisma = new PrismaService();
    service = new FunctionsService(prisma);
    await prisma.$connect();
    const versions = await prisma.$queryRaw<Array<{ version: string }>>`SELECT VERSION() AS version`;
    if (!versions[0]?.version.startsWith('8.4.')) {
      throw new Error('FM-02 integration tests require MySQL 8.4');
    }
  });

  beforeEach(async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 12);
    const organization = await prisma.organization.create({
      data: { name: `FM-02 Test ${suffix}`, slug: `fm02-test-${suffix}` },
    });
    organizationId = organization.id;
    const users = await Promise.all(['actor', 'old', 'new', 'next'].map((label) =>
      prisma.user.create({
        data: {
          organizationId,
          name: `${label} user`,
          email: `${label}.${suffix}@example.test`,
          passwordHash: 'integration-test-only',
          status: 'ACTIVE',
        },
      }),
    ));
    userIds = users.map((user) => user.id);
    [actorId] = userIds;
    const fn = await prisma.function.create({
      data: {
        organizationId,
        code: `FM02-${suffix}`,
        name: 'FM-02 integration function',
        status: 'ACTIVE',
      },
    });
    functionId = fn.id;
  });

  afterEach(async () => {
    if (!organizationId) return;
    await prisma.functionRepresentativeAssignment.deleteMany({ where: { organizationId } });
    await prisma.function.deleteMany({ where: { organizationId } });
    await prisma.user.deleteMany({ where: { organizationId } });
    await prisma.organization.deleteMany({ where: { id: organizationId } });
    organizationId = '';
  });

  afterAll(async () => {
    if (prisma) await prisma.$disconnect();
  });

  const utcDate = (offset: number) => {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + offset);
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  };
  const dateString = (offset: number) => utcDate(offset).toISOString().slice(0, 10);

  async function createAssignment(userId: string, type: 'PRIMARY' | 'BACKUP', startOffset: number) {
    return prisma.functionRepresentativeAssignment.create({
      data: {
        organizationId,
        functionId,
        userId,
        assignmentType: type,
        effectiveFrom: utcDate(startOffset),
        createdByUserId: actorId,
      },
    });
  }

  it('enforces primary-first, same-user overlap and email-free tenant-scoped reads', async () => {
    await expect(assignmentService().assignRepresentative(organizationId, functionId, actorId, {
      userId: userIds[2], assignmentType: 'BACKUP', effectiveFrom: dateString(0),
    })).rejects.toThrow('The first representative assignment must be PRIMARY');
    expect(await prisma.functionRepresentativeAssignment.count({ where: { organizationId, functionId } })).toBe(0);

    const primary = await assignmentService().assignRepresentative(organizationId, functionId, actorId, {
      userId: userIds[1], assignmentType: 'PRIMARY', effectiveFrom: dateString(0),
    });
    expect(primary.assignmentType).toBe('PRIMARY');
    await expect(assignmentService().assignRepresentative(organizationId, functionId, actorId, {
      userId: userIds[1], assignmentType: 'BACKUP', effectiveFrom: dateString(0),
    })).rejects.toThrow('The same user cannot hold overlapping representative assignments');

    const rows = await assignmentService().listRepresentatives(organizationId, functionId);
    expect(rows).toHaveLength(1);
    expect(rows[0].assignmentType).toBe('PRIMARY');
    expect(rows[0].userId).toBe(userIds[1]);
    expect(rows[0].user).not.toHaveProperty('email');

    const foreign = await prisma.organization.create({
      data: { name: 'Foreign FM-02 Test', slug: `fm02-foreign-${randomUUID()}` },
    });
    try {
      const foreignFunction = await prisma.function.create({
        data: { organizationId: foreign.id, code: 'FM02-FOREIGN', name: 'Foreign function', status: 'ACTIVE' },
      });
      await expect(assignmentService().listRepresentatives(organizationId, foreignFunction.id))
        .rejects.toThrow('Function not found');
    } finally {
      await prisma.function.deleteMany({ where: { organizationId: foreign.id } });
      await prisma.organization.delete({ where: { id: foreign.id } });
    }
  });

  it('atomically transitions PRIMARY and ends the replacement user’s overlapping BACKUP', async () => {
    const today = utcDate(0);
    const previousPrimary = await createAssignment(userIds[1], 'PRIMARY', -1);
    const replacementBackup = await createAssignment(userIds[2], 'BACKUP', 0);

    await assignmentService().changePrimary(organizationId, functionId, actorId, {
      userId: userIds[2], effectiveFrom: dateString(1),
    });

    const rows = await prisma.functionRepresentativeAssignment.findMany({
      where: { organizationId, functionId }, orderBy: { effectiveFrom: 'asc' },
    });
    expect(rows).toHaveLength(3);
    const endedPrimary = rows.find((row) => row.id === previousPrimary.id);
    const endedBackup = rows.find((row) => row.id === replacementBackup.id);
    const newPrimary = rows.find((row) => row.id !== previousPrimary.id && row.assignmentType === 'PRIMARY');
    expect(endedPrimary).toMatchObject({
      assignmentType: 'PRIMARY', effectiveTo: utcDate(1), endedByUserId: actorId,
    });
    expect(endedPrimary?.endedAt).toBeInstanceOf(Date);
    expect(endedBackup).toMatchObject({
      assignmentType: 'BACKUP', userId: userIds[2], effectiveTo: utcDate(1), endedByUserId: actorId,
    });
    expect(endedBackup?.endedAt).toBeInstanceOf(Date);
    expect(endedBackup?.cancelledAt).toBeNull();
    expect(newPrimary).toMatchObject({
      assignmentType: 'PRIMARY', userId: userIds[2], effectiveFrom: utcDate(1), effectiveTo: null,
    });
    expect(rows.filter((row) => row.assignmentType === 'PRIMARY')).toHaveLength(2);
    expect(today.getTime()).toBeLessThan(utcDate(1).getTime());
  });

  it('rolls back transition writes if final invariant validation fails', async () => {
    const primary = await createAssignment(userIds[1], 'PRIMARY', -1);
    const backup = await createAssignment(userIds[2], 'BACKUP', 0);
    const validator = vi.spyOn(service as unknown as { assertValidAssignments: () => Promise<void> }, 'assertValidAssignments')
      .mockRejectedValueOnce(new Error('injected final-validation failure'));

    try {
      await expect(assignmentService().changePrimary(organizationId, functionId, actorId, {
        userId: userIds[2], effectiveFrom: dateString(1),
      })).rejects.toThrow('injected final-validation failure');
    } finally {
      validator.mockRestore();
    }

    const rows = await prisma.functionRepresentativeAssignment.findMany({ where: { organizationId, functionId } });
    expect(rows).toHaveLength(2);
    expect(rows.find((row) => row.id === primary.id)).toMatchObject({
      assignmentType: 'PRIMARY', effectiveFrom: primary.effectiveFrom, effectiveTo: null,
      endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
    });
    expect(rows.find((row) => row.id === backup.id)).toMatchObject({
      assignmentType: 'BACKUP', effectiveFrom: backup.effectiveFrom, effectiveTo: null,
      endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
    });
  });

  it('rejects ending PRIMARY when BACKUP coverage would be lost and preserves the row', async () => {
    const primary = await createAssignment(userIds[1], 'PRIMARY', -1);
    await createAssignment(userIds[2], 'BACKUP', 0);
    await expect(assignmentService().endRepresentative(
      organizationId, functionId, primary.id, actorId, dateString(1),
    )).rejects.toThrow('Every effective representative period must have exactly one PRIMARY');
    const unchanged = await prisma.functionRepresentativeAssignment.findUnique({ where: { id: primary.id } });
    expect(unchanged).toMatchObject({
      assignmentType: 'PRIMARY', effectiveFrom: primary.effectiveFrom, effectiveTo: null,
      endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
    });
  });

  it('rejects cutting over on the same date an overlapping BACKUP became effective', async () => {
    const primary = await createAssignment(userIds[1], 'PRIMARY', -1);
    const backup = await createAssignment(userIds[2], 'BACKUP', 0);
    await expect(assignmentService().changePrimary(organizationId, functionId, actorId, {
      userId: userIds[2], effectiveFrom: dateString(0),
    })).rejects.toThrow('An effective same-day BACKUP cannot be ended at this cutover');
    const rows = await prisma.functionRepresentativeAssignment.findMany({ where: { organizationId, functionId } });
    expect(rows).toHaveLength(2);
    expect(rows.find((row) => row.id === primary.id)).toMatchObject({
      effectiveTo: null, endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
    });
    expect(rows.find((row) => row.id === backup.id)).toMatchObject({
      effectiveTo: null, endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
    });
  });

  it('serializes simultaneous conflicting writes on the owning Function row', async () => {
    await createAssignment(userIds[1], 'PRIMARY', 0);
    const requests = [1, 2].map(() => assignmentService().assignRepresentative(organizationId, functionId, actorId, {
      userId: userIds[2], assignmentType: 'BACKUP', effectiveFrom: dateString(1),
    }));
    const results = await Promise.allSettled(requests);
    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    const rejected = results.filter((result) => result.status === 'rejected');
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const assignments = await prisma.functionRepresentativeAssignment.findMany({
      where: { organizationId, functionId }, orderBy: { effectiveFrom: 'asc' },
    });
    expect(assignments).toHaveLength(2);
    const primary = assignments.find((row) => row.assignmentType === 'PRIMARY');
    const backups = assignments.filter((row) => row.assignmentType === 'BACKUP');
    expect(primary).toBeDefined();
    expect(backups).toHaveLength(1);
    expect(backups[0]).toMatchObject({
      userId: userIds[2], effectiveFrom: utcDate(1), effectiveTo: null, cancelledAt: null,
    });
    expect(primary!.effectiveFrom <= backups[0].effectiveFrom).toBe(true);
    expect(primary!.effectiveTo === null || primary!.effectiveTo > backups[0].effectiveFrom).toBe(true);
  });
});
