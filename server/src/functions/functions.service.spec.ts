import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FunctionStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { FunctionsService } from './functions.service.js';

describe('FunctionsService', () => {
  let service: FunctionsService;
  const tx = {
    function: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      count: vi.fn(),
    },
    functionRepresentativeAssignment: { count: vi.fn(), findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
    user: { findFirst: vi.fn() },
    $executeRaw: vi.fn(),
    $queryRaw: vi.fn(),
  };
  const prisma = {
    function: { findFirst: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(async (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new FunctionsService(prisma as unknown as PrismaService);
    tx.$executeRaw.mockResolvedValue(1);
    tx.$queryRaw.mockResolvedValue([{ nextValue: 1 }]);
    tx.functionRepresentativeAssignment.count.mockResolvedValue(0);
  });

  it('allocates the first organization-scoped code from FunctionCodeSequence', async () => {
    tx.function.create.mockResolvedValue({ id: 'function-1', code: 'FUN-000001' });

    await service.create('org-1', { name: 'Finance' });

    expect(tx.$executeRaw).toHaveBeenCalledOnce();
    expect(tx.function.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ organizationId: 'org-1', code: 'FUN-000001' }),
    }));
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { isolationLevel: 'Serializable' },
    );
  });

  it('does not allow a parent outside the authenticated organization', async () => {
    tx.function.findFirst.mockResolvedValue(null);
    await expect(service.create('org-1', {
      name: 'Child', parentFunctionId: 'other-org-parent',
    })).rejects.toThrow(BadRequestException);
    expect(tx.function.create).not.toHaveBeenCalled();
  });

  it('rejects a whitespace-only function name', async () => {
    await expect(service.create('org-1', { name: '   ' }))
      .rejects.toThrow(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejects an active function under an inactive parent', async () => {
    tx.function.findFirst.mockResolvedValue({ id: 'parent-1', status: FunctionStatus.INACTIVE });
    await expect(service.create('org-1', {
      name: 'Child', parentFunctionId: 'parent-1',
    })).rejects.toThrow(BadRequestException);
    expect(tx.function.create).not.toHaveBeenCalled();
  });

  it('rejects direct self-parenting', async () => {
    tx.function.findFirst.mockResolvedValue({
      id: 'function-1', organizationId: 'org-1',
      status: FunctionStatus.ACTIVE, parentFunctionId: null,
    });
    await expect(service.update('org-1', 'function-1', {
      parentFunctionId: 'function-1',
    })).rejects.toThrow(BadRequestException);
  });

  it('rejects circular parent assignments', async () => {
    tx.function.findFirst
      .mockResolvedValueOnce({ id: 'function-1', organizationId: 'org-1', status: FunctionStatus.ACTIVE, parentFunctionId: null })
      .mockResolvedValueOnce({ parentFunctionId: 'function-1' });

    await expect(service.update('org-1', 'function-1', {
      parentFunctionId: 'ancestor-1',
    })).rejects.toThrow(BadRequestException);
    expect(tx.function.update).not.toHaveBeenCalled();
  });

  it('blocks deactivation while active children exist', async () => {
    tx.$queryRaw.mockResolvedValue([{ id: 'parent-1' }]);
    tx.function.findFirst.mockResolvedValue({ id: 'parent-1', status: FunctionStatus.ACTIVE });
    tx.function.count.mockResolvedValue(1);

    await expect(service.updateStatus('org-1', 'parent-1', FunctionStatus.INACTIVE))
      .rejects.toThrow(ConflictException);
    expect(tx.function.update).not.toHaveBeenCalled();
  });

  it('rejects reactivation beneath an inactive parent', async () => {
    tx.$queryRaw.mockResolvedValue([{ id: 'child-1' }]);
    tx.function.findFirst
      .mockResolvedValueOnce({
        id: 'child-1', status: FunctionStatus.INACTIVE,
        parentFunctionId: 'parent-1',
      })
      .mockResolvedValueOnce({ id: 'parent-1', status: FunctionStatus.INACTIVE });
    await expect(service.updateStatus('org-1', 'child-1', FunctionStatus.ACTIVE))
      .rejects.toThrow(BadRequestException);
    expect(tx.function.update).not.toHaveBeenCalled();
  });

  it('scopes detail lookup by organization and returns not found across tenants', async () => {
    prisma.function.findFirst.mockResolvedValue(null);
    await expect(service.findOne('org-1', 'function-from-org-2')).rejects.toThrow(NotFoundException);
    expect(prisma.function.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'function-from-org-2', organizationId: 'org-1' },
    }));
  });

  it('blocks Function deactivation while an active/future representative row exists', async () => {
    tx.$queryRaw.mockResolvedValue([{ id: 'function-1' }]);
    tx.function.findFirst.mockResolvedValue({ id: 'function-1', status: FunctionStatus.ACTIVE });
    tx.functionRepresentativeAssignment.count.mockResolvedValue(1);
    await expect(service.updateStatus('org-1', 'function-1', 'INACTIVE')).rejects.toThrow(ConflictException);
    expect(tx.function.update).not.toHaveBeenCalled();
    expect(tx.$queryRaw).toHaveBeenCalledOnce();
  });

  it('requires a PRIMARY before adding a first BACKUP', async () => {
    tx.$queryRaw.mockResolvedValue([{ id: 'function-1' }]);
    tx.function.findFirst.mockResolvedValue({ id: 'function-1', status: FunctionStatus.ACTIVE });
    tx.user.findFirst.mockResolvedValue({ id: 'user-1', status: 'ACTIVE' });
    tx.functionRepresentativeAssignment.findMany.mockResolvedValue([]);
    await expect(service.assignRepresentative('org-1', 'function-1', 'actor-1', {
      userId: 'user-1', assignmentType: 'BACKUP', effectiveFrom: new Date().toISOString().slice(0, 10),
    })).rejects.toThrow(ConflictException);
    expect(tx.functionRepresentativeAssignment.create).not.toHaveBeenCalled();
  });

  it('preserves a replacement-user BACKUP that starts after a finite replacement PRIMARY ends', async () => {
    const currentPrimary = {
      id: 'primary-current', organizationId: 'org-1', functionId: 'function-1', userId: 'user-old',
      assignmentType: 'PRIMARY', effectiveFrom: new Date('2026-12-01T00:00:00.000Z'),
      effectiveTo: null, cancelledAt: null,
    };
    const nextPrimary = {
      id: 'primary-next', organizationId: 'org-1', functionId: 'function-1', userId: 'user-next',
      assignmentType: 'PRIMARY', effectiveFrom: new Date('2026-12-20T00:00:00.000Z'),
      effectiveTo: null, cancelledAt: null,
    };
    const laterBackup = {
      id: 'backup-later', organizationId: 'org-1', functionId: 'function-1', userId: 'user-new',
      assignmentType: 'BACKUP', effectiveFrom: new Date('2026-12-21T00:00:00.000Z'),
      effectiveTo: null, cancelledAt: null,
    };
    const replacementPrimary = {
      id: 'primary-replacement', organizationId: 'org-1', functionId: 'function-1', userId: 'user-new',
      assignmentType: 'PRIMARY', effectiveFrom: new Date('2026-12-16T00:00:00.000Z'),
      effectiveTo: new Date('2026-12-20T00:00:00.000Z'), cancelledAt: null,
    };
    tx.$queryRaw.mockResolvedValue([{ id: 'function-1' }]);
    tx.function.findFirst.mockResolvedValue({ id: 'function-1', status: FunctionStatus.ACTIVE });
    tx.user.findFirst.mockResolvedValue({ id: 'user-new', status: 'ACTIVE' });
    tx.functionRepresentativeAssignment.findMany
      .mockResolvedValueOnce([currentPrimary, nextPrimary, laterBackup])
      .mockResolvedValueOnce([
        { ...currentPrimary, effectiveTo: replacementPrimary.effectiveFrom },
        nextPrimary,
        laterBackup,
        replacementPrimary,
      ]);
    tx.functionRepresentativeAssignment.create.mockResolvedValue({ id: 'primary-replacement' });
    tx.functionRepresentativeAssignment.findFirst.mockResolvedValue({
      ...replacementPrimary,
      user: { id: 'user-new', name: 'New user', status: 'ACTIVE' },
    });

    await service.changePrimary('org-1', 'function-1', 'actor-1', {
      userId: 'user-new', effectiveFrom: '2026-12-16',
    }, undefined, '2026-12-20');

    expect(tx.functionRepresentativeAssignment.update).toHaveBeenCalledTimes(1);
    expect(tx.functionRepresentativeAssignment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'primary-current' },
    }));
    expect(tx.functionRepresentativeAssignment.create).toHaveBeenCalledOnce();
  });

  it('rejects replacing a BACKUP that is already effective on the same-day cutover', async () => {
    const today = new Date();
    const utcToday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const yesterday = new Date(utcToday);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    tx.$queryRaw.mockResolvedValue([{ id: 'function-1' }]);
    tx.function.findFirst.mockResolvedValue({ id: 'function-1', status: FunctionStatus.ACTIVE });
    tx.user.findFirst.mockResolvedValue({ id: 'user-new', status: 'ACTIVE' });
    tx.functionRepresentativeAssignment.findMany.mockResolvedValue([
      { id: 'primary-current', userId: 'user-old', assignmentType: 'PRIMARY', effectiveFrom: yesterday, effectiveTo: null, cancelledAt: null },
      { id: 'backup-today', userId: 'user-new', assignmentType: 'BACKUP', effectiveFrom: utcToday, effectiveTo: null, cancelledAt: null },
    ]);

    await expect(service.changePrimary('org-1', 'function-1', 'actor-1', {
      userId: 'user-new', effectiveFrom: utcToday.toISOString().slice(0, 10),
    })).rejects.toThrow(ConflictException);
    expect(tx.functionRepresentativeAssignment.create).not.toHaveBeenCalled();
  });

  it('rejects impossible strict date-only input before starting a transaction', async () => {
    await expect(service.assignRepresentative('org-1', 'function-1', 'actor-1', {
      userId: 'user-1', assignmentType: 'PRIMARY', effectiveFrom: '2026-02-30',
    })).rejects.toThrow(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});
