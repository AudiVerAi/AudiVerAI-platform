import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { FunctionRepresentativeType, FunctionStatus, UserStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateFunctionRepresentativeAssignmentDto } from './dto/create-function-representative-assignment.dto.js';
import { ChangeFunctionPrimaryDto } from './dto/change-function-primary.dto.js';
import { ReplaceFunctionRepresentativeAssignmentDto } from './dto/replace-function-representative-assignment.dto.js';
import { CreateFunctionDto } from './dto/create-function.dto.js';
import { ListFunctionsDto } from './dto/list-functions.dto.js';
import { UpdateFunctionStatusDto } from './dto/update-function-status.dto.js';
import { UpdateFunctionDto } from './dto/update-function.dto.js';

@Injectable()
export class FunctionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, dto: CreateFunctionDto) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('Function name is required');

    return this.prisma.$transaction(async (tx) => {
      if (dto.parentFunctionId) {
        await this.validateParent(tx, organizationId, dto.parentFunctionId, true);
      }
      const code = await this.allocateCode(tx, organizationId);
      return tx.function.create({
        data: {
          organizationId,
          code,
          name,
          description: dto.description?.trim() || null,
          parentFunctionId: dto.parentFunctionId ?? null,
        },
        include: { parent: { select: { id: true, code: true, name: true, status: true } } },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async findAll(organizationId: string, query: ListFunctionsDto) {
    const search = query.search?.trim();
    const parentFilter = query.parentId
      ? { parentFunctionId: query.parentId }
      : query.hierarchy === 'roots'
        ? { parentFunctionId: null }
        : query.hierarchy === 'children'
          ? { parentFunctionId: { not: null } }
          : {};

    return this.prisma.function.findMany({
      where: {
        organizationId,
        ...(query.status ? { status: query.status } : {}),
        ...parentFilter,
        ...(search
          ? { OR: [
              { code: { contains: search } },
              { name: { contains: search } },
            ] }
          : {}),
      },
      orderBy: [{ code: 'asc' }],
      include: {
        parent: { select: { id: true, code: true, name: true, status: true } },
        _count: { select: { children: true } },
      },
    });
  }

  async findOne(organizationId: string, id: string) {
    const record = await this.prisma.function.findFirst({
      where: { id, organizationId },
      include: {
        parent: { select: { id: true, code: true, name: true, status: true } },
        children: {
          select: { id: true, code: true, name: true, status: true },
          orderBy: { code: 'asc' },
        },
      },
    });
    if (!record) throw new NotFoundException('Function not found');
    return record;
  }

  async update(organizationId: string, id: string, dto: UpdateFunctionDto) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.function.findFirst({ where: { id, organizationId } });
      if (!current) throw new NotFoundException('Function not found');

      let parentFunctionId = current.parentFunctionId;
      if (dto.parentFunctionId !== undefined) {
        parentFunctionId = dto.parentFunctionId || null;
        if (parentFunctionId) {
          await this.validateParent(tx, organizationId, parentFunctionId, current.status === FunctionStatus.ACTIVE);
          await this.validateNoCycle(tx, organizationId, id, parentFunctionId);
        }
      }

      const name = dto.name === undefined ? undefined : dto.name.trim();
      if (name !== undefined && !name) {
        throw new BadRequestException('Function name is required');
      }

      return tx.function.update({
        where: { id_organizationId: { id, organizationId } },
        data: {
          ...(name !== undefined ? { name } : {}),
          ...(dto.description !== undefined
            ? { description: dto.description?.trim() || null }
            : {}),
          ...(dto.parentFunctionId !== undefined ? { parentFunctionId } : {}),
        },
        include: { parent: { select: { id: true, code: true, name: true, status: true } } },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async updateStatus(organizationId: string, id: string, status: UpdateFunctionStatusDto['status']) {
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, id);
      const current = await tx.function.findFirst({ where: { id, organizationId } });
      if (!current) throw new NotFoundException('Function not found');
      if (current.status === status) return current;

      if (status === FunctionStatus.INACTIVE) {
        const assigned = await tx.functionRepresentativeAssignment.count({
          where: {
            organizationId,
            functionId: id,
            cancelledAt: null,
            OR: [{ effectiveTo: null }, { effectiveTo: { gt: this.utcToday() } }],
          },
        });
        if (assigned > 0) {
          throw new ConflictException(
            'End or cancel current and future representative assignments before deactivating this function',
          );
        }
        const activeChildren = await tx.function.count({
          where: {
            organizationId,
            parentFunctionId: id,
            status: FunctionStatus.ACTIVE,
          },
        });
        if (activeChildren > 0) {
          throw new ConflictException(
            'Reassign or deactivate active child functions before deactivating this function',
          );
        }
      } else if (current.parentFunctionId) {
        await this.validateParent(tx, organizationId, current.parentFunctionId, true);
      }

      return tx.function.update({
        where: { id_organizationId: { id, organizationId } },
        data: { status },
        include: {
          parent: { select: { id: true, code: true, name: true, status: true } },
          children: {
            select: { id: true, code: true, name: true, status: true },
            orderBy: { code: 'asc' },
          },
        },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async listRepresentatives(organizationId: string, functionId: string, history = false, from?: string, to?: string) {
    const record = await this.prisma.function.findFirst({ where: { id: functionId, organizationId }, select: { id: true } });
    if (!record) throw new NotFoundException('Function not found');
    const fromDate = from ? this.parseDate(from) : undefined;
    const toDate = to ? this.parseDate(to) : undefined;
    if (fromDate && toDate && fromDate.getTime() >= toDate.getTime()) {
      throw new BadRequestException('History range must have from before to');
    }
    const today = this.utcToday();
    const rows = await this.prisma.functionRepresentativeAssignment.findMany({
      where: {
        organizationId,
        functionId,
        ...(history ? {} : {
          cancelledAt: null,
          effectiveFrom: { lte: today },
          OR: [{ effectiveTo: null }, { effectiveTo: { gt: today } }],
        }),
        ...(fromDate || toDate ? {
          ...(fromDate ? { effectiveFrom: { gte: fromDate } } : {}),
          ...(toDate ? { effectiveFrom: { lt: toDate } } : {}),
        } : {}),
      },
      orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
      include: { user: { select: { id: true, name: true, status: true } } },
    });
    return rows.map((row) => ({ ...row, state: this.assignmentState(row, today) }));
  }

  async assignRepresentative(organizationId: string, functionId: string, actorId: string, dto: CreateFunctionRepresentativeAssignmentDto) {
    const start = this.parseDate(dto.effectiveFrom);
    const end = dto.effectiveTo ? this.parseDate(dto.effectiveTo) : null;
    this.validateNewDates(start, end);
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, functionId);
      await this.requireActiveFunction(tx, organizationId, functionId);
      await this.requireActiveUser(tx, organizationId, dto.userId);
      const existing = await tx.functionRepresentativeAssignment.findMany({ where: { organizationId, functionId } });
      if (!existing.length && dto.assignmentType !== 'PRIMARY') {
        throw new ConflictException('The first representative assignment must be PRIMARY');
      }
      const created = await tx.functionRepresentativeAssignment.create({ data: {
        organizationId, functionId, userId: dto.userId,
        assignmentType: dto.assignmentType as FunctionRepresentativeType,
        effectiveFrom: start, effectiveTo: end, createdByUserId: actorId,
      } });
      await this.assertValidAssignments(tx, organizationId, functionId);
      return this.assignmentWithUser(tx, created.id, organizationId);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async changePrimary(organizationId: string, functionId: string, actorId: string, dto: ChangeFunctionPrimaryDto, expectedAssignmentId?: string, replacementEffectiveTo?: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, functionId);
      await this.requireActiveFunction(tx, organizationId, functionId);
      const start = this.parseDate(dto.effectiveFrom);
      const replacementEnd = replacementEffectiveTo ? this.parseDate(replacementEffectiveTo) : null;
      this.validateNewDates(start, replacementEnd);
      await this.requireActiveUser(tx, organizationId, dto.userId);
      const rows = await tx.functionRepresentativeAssignment.findMany({ where: { organizationId, functionId, cancelledAt: null } });
      const today = this.utcToday();
      const currentPrimary = rows.filter((row) => row.assignmentType === FunctionRepresentativeType.PRIMARY &&
        row.effectiveFrom <= start && (!row.effectiveTo || row.effectiveTo > start));
      if (currentPrimary.length !== 1) throw new ConflictException('A single PRIMARY must cover the primary transition date');
      if (expectedAssignmentId && currentPrimary[0].id !== expectedAssignmentId) {
        throw new ConflictException('The referenced PRIMARY is no longer effective at the transition date');
      }
      const previous = currentPrimary[0];
      if (previous.effectiveFrom.getTime() === start.getTime()) {
        if (previous.effectiveFrom > today) {
          await tx.functionRepresentativeAssignment.update({ where: { id: previous.id }, data: { cancelledAt: new Date(), cancelledByUserId: actorId } });
        } else throw new ConflictException('A same-day primary cannot be replaced with a zero-length assignment');
      } else {
        await tx.functionRepresentativeAssignment.update({ where: { id: previous.id }, data: { effectiveTo: start, endedAt: new Date(), endedByUserId: actorId } });
      }
      const overlappingBackups = rows.filter((row) => row.userId === dto.userId && row.assignmentType === FunctionRepresentativeType.BACKUP &&
        (row.effectiveTo === null || row.effectiveTo > start) &&
        (!replacementEnd || row.effectiveFrom < replacementEnd) && !row.cancelledAt);
      for (const backup of overlappingBackups) {
        if (backup.effectiveFrom.getTime() === today.getTime() && start.getTime() === today.getTime()) {
          throw new ConflictException('An effective same-day BACKUP cannot be ended at this cutover');
        }
        if (backup.effectiveFrom < start) {
          await tx.functionRepresentativeAssignment.update({ where: { id: backup.id }, data: { effectiveTo: start, endedAt: new Date(), endedByUserId: actorId } });
        } else {
          await tx.functionRepresentativeAssignment.update({ where: { id: backup.id }, data: { cancelledAt: new Date(), cancelledByUserId: actorId } });
        }
      }
      const created = await tx.functionRepresentativeAssignment.create({ data: {
        organizationId, functionId, userId: dto.userId,
        assignmentType: FunctionRepresentativeType.PRIMARY, effectiveFrom: start,
        effectiveTo: replacementEnd, createdByUserId: actorId,
      } });
      await this.assertValidAssignments(tx, organizationId, functionId);
      return this.assignmentWithUser(tx, created.id, organizationId);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async endRepresentative(organizationId: string, functionId: string, assignmentId: string, actorId: string, effectiveTo: string) {
    const end = this.parseDate(effectiveTo);
    this.validateNewDates(end, null);
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, functionId);
      const row = await tx.functionRepresentativeAssignment.findFirst({ where: { id: assignmentId, functionId, organizationId, cancelledAt: null } });
      if (!row) throw new NotFoundException('Representative assignment not found');
      if (row.effectiveFrom >= end || (row.effectiveTo && end >= row.effectiveTo)) throw new ConflictException('End date must be inside the assignment period');
      const changed = await tx.functionRepresentativeAssignment.update({ where: { id: assignmentId }, data: { effectiveTo: end, endedAt: new Date(), endedByUserId: actorId } });
      await this.assertValidAssignments(tx, organizationId, functionId);
      return this.assignmentWithUser(tx, changed.id, organizationId);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async cancelRepresentative(organizationId: string, functionId: string, assignmentId: string, actorId: string) {
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, functionId);
      const row = await tx.functionRepresentativeAssignment.findFirst({ where: { id: assignmentId, functionId, organizationId, cancelledAt: null } });
      if (!row) throw new NotFoundException('Representative assignment not found');
      if (row.effectiveFrom <= this.utcToday()) throw new ConflictException('Only a future assignment can be cancelled');
      const changed = await tx.functionRepresentativeAssignment.update({ where: { id: assignmentId }, data: { cancelledAt: new Date(), cancelledByUserId: actorId } });
      await this.assertValidAssignments(tx, organizationId, functionId);
      return this.assignmentWithUser(tx, changed.id, organizationId);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async replaceRepresentative(organizationId: string, functionId: string, assignmentId: string, actorId: string, dto: ReplaceFunctionRepresentativeAssignmentDto) {
    const target = await this.prisma.functionRepresentativeAssignment.findFirst({
      where: { id: assignmentId, organizationId, functionId, cancelledAt: null },
    });
    if (!target) throw new NotFoundException('Representative assignment not found');
    if (target.assignmentType === FunctionRepresentativeType.PRIMARY) {
      return this.changePrimary(organizationId, functionId, actorId, dto, assignmentId, dto.effectiveTo);
    }
    const start = this.parseDate(dto.effectiveFrom);
    const end = dto.effectiveTo ? this.parseDate(dto.effectiveTo) : null;
    this.validateNewDates(start, end);
    return this.prisma.$transaction(async (tx) => {
      await this.lockFunction(tx, organizationId, functionId);
      await this.requireActiveFunction(tx, organizationId, functionId);
      const old = await tx.functionRepresentativeAssignment.findFirst({ where: { id: assignmentId, organizationId, functionId, cancelledAt: null } });
      if (!old) throw new NotFoundException('Representative assignment not found');
      await this.requireActiveUser(tx, organizationId, dto.userId);
      if (old.effectiveFrom < start) {
        await tx.functionRepresentativeAssignment.update({ where: { id: old.id }, data: { effectiveTo: start, endedAt: new Date(), endedByUserId: actorId } });
      } else if (old.effectiveFrom > this.utcToday()) {
        await tx.functionRepresentativeAssignment.update({ where: { id: old.id }, data: { cancelledAt: new Date(), cancelledByUserId: actorId } });
      } else throw new ConflictException('A same-day assignment cannot be replaced with a zero-length interval');
      const created = await tx.functionRepresentativeAssignment.create({ data: {
        organizationId, functionId, userId: dto.userId, assignmentType: old.assignmentType,
        effectiveFrom: start, effectiveTo: end, createdByUserId: actorId,
      } });
      await this.assertValidAssignments(tx, organizationId, functionId);
      return this.assignmentWithUser(tx, created.id, organizationId);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  private async lockFunction(tx: Prisma.TransactionClient, organizationId: string, functionId: string) {
    const locked = await tx.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM \`Function\` WHERE id = ${functionId} AND organizationId = ${organizationId} FOR UPDATE
    `;
    if (!locked.length) throw new NotFoundException('Function not found');
  }

  private async requireActiveFunction(tx: Prisma.TransactionClient, organizationId: string, functionId: string) {
    const record = await tx.function.findFirst({ where: { id: functionId, organizationId } });
    if (!record) throw new NotFoundException('Function not found');
    if (record.status !== FunctionStatus.ACTIVE) throw new ConflictException('Representatives can only be assigned to an active function');
  }

  private async requireActiveUser(tx: Prisma.TransactionClient, organizationId: string, userId: string) {
    const user = await tx.user.findFirst({ where: { id: userId, organizationId }, select: { id: true, status: true } });
    if (!user) throw new NotFoundException('User not found');
    if (user.status !== UserStatus.ACTIVE) throw new BadRequestException('Representative must be an active organization user');
  }

  private async assertValidAssignments(tx: Prisma.TransactionClient, organizationId: string, functionId: string) {
    const rows = await tx.functionRepresentativeAssignment.findMany({ where: { organizationId, functionId, cancelledAt: null } });
    for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i], b = rows[j];
      const overlap = a.effectiveFrom < (b.effectiveTo ?? new Date('9999-12-31T00:00:00.000Z')) &&
        b.effectiveFrom < (a.effectiveTo ?? new Date('9999-12-31T00:00:00.000Z'));
      if (overlap && a.userId === b.userId) throw new ConflictException('The same user cannot hold overlapping representative assignments');
    }
    const boundaries = [...new Map(rows.flatMap((row) => [row.effectiveFrom, ...(row.effectiveTo ? [row.effectiveTo] : [])]).map((date) => [date.getTime(), date])).values()].sort((a, b) => a.getTime() - b.getTime());
    for (const date of boundaries) {
      const effective = rows.filter((row) => row.effectiveFrom <= date && (!row.effectiveTo || row.effectiveTo > date));
      if (!effective.length) continue;
      const primaries = effective.filter((row) => row.assignmentType === FunctionRepresentativeType.PRIMARY);
      if (primaries.length !== 1) throw new ConflictException('Every effective representative period must have exactly one PRIMARY');
    }
  }

  private async assignmentWithUser(tx: Prisma.TransactionClient, id: string, organizationId: string) {
    const row = await tx.functionRepresentativeAssignment.findFirst({ where: { id, organizationId }, include: { user: { select: { id: true, name: true, status: true } } } });
    if (!row) throw new NotFoundException('Representative assignment not found');
    return { ...row, state: this.assignmentState(row, this.utcToday()) };
  }

  private assignmentState(row: { effectiveFrom: Date; effectiveTo: Date | null; cancelledAt: Date | null }, today: Date) {
    if (row.cancelledAt) return 'CANCELLED';
    if (row.effectiveFrom > today) return 'SCHEDULED';
    if (!row.effectiveTo || row.effectiveTo > today) return 'CURRENT';
    return 'ENDED';
  }

  private parseDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new BadRequestException('Dates must use YYYY-MM-DD');
    const date = new Date(`${value}T00:00:00.000Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new BadRequestException('Date is invalid');
    return date;
  }

  private utcToday() {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  private validateNewDates(start: Date, end: Date | null) {
    if (start < this.utcToday()) throw new BadRequestException('Backdated representative assignments are not allowed');
    if (end && end < this.utcToday()) throw new BadRequestException('Past end dates are not allowed');
    if (end && end <= start) throw new BadRequestException('End date must be after start date');
  }

  private async allocateCode(tx: Prisma.TransactionClient, organizationId: string) {
    // MySQL's LAST_INSERT_ID expression returns the allocated value from the
    // same transaction/connection, including on the duplicate-key increment path.
    await tx.$executeRaw`
      INSERT INTO FunctionCodeSequence (organizationId, nextValue, updatedAt)
      VALUES (${organizationId}, LAST_INSERT_ID(1), NOW(3))
      ON DUPLICATE KEY UPDATE
        nextValue = LAST_INSERT_ID(nextValue + 1),
        updatedAt = NOW(3)
    `;
    const rows = await tx.$queryRaw<Array<{ nextValue: bigint | number }>>`
      SELECT LAST_INSERT_ID() AS nextValue
    `;
    const nextValue = Number(rows[0]?.nextValue);
    if (!Number.isSafeInteger(nextValue) || nextValue < 1) {
      throw new ConflictException('Unable to allocate a function code');
    }
    return `FUN-${String(nextValue).padStart(6, '0')}`;
  }

  private async validateParent(
    tx: Prisma.TransactionClient,
    organizationId: string,
    parentId: string,
    requireActive: boolean,
  ) {
    const parent = await tx.function.findFirst({
      where: { id: parentId, organizationId },
      select: { id: true, status: true },
    });
    if (!parent) throw new BadRequestException('Parent function must belong to your organization');
    if (requireActive && parent.status !== FunctionStatus.ACTIVE) {
      throw new BadRequestException('An active function must have an active parent');
    }
  }

  private async validateNoCycle(
    tx: Prisma.TransactionClient,
    organizationId: string,
    functionId: string,
    proposedParentId: string,
  ) {
    const visited = new Set<string>();
    let cursor: string | null = proposedParentId;
    while (cursor) {
      if (cursor === functionId) {
        throw new BadRequestException('Function hierarchy cannot contain a cycle');
      }
      if (visited.has(cursor)) {
        throw new ConflictException('Existing function hierarchy contains a cycle');
      }
      visited.add(cursor);
      const parent: { parentFunctionId: string | null } | null = await tx.function.findFirst({
        where: { id: cursor, organizationId },
        select: { parentFunctionId: true },
      });
      cursor = parent?.parentFunctionId ?? null;
    }
  }
}
