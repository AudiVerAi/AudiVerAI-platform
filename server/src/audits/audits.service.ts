import {
  BadRequestException,
  ForbiddenException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AuditParty,
  ParticipantRole,
} from '../generated/prisma/enums.js';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink, access } from 'node:fs/promises';
import { resolve } from 'node:path';import { PrismaService } from '../prisma/prisma.service.js';
import { generateReferenceCode } from '../common/reference-code.js';
import { CreateAuditDto } from './dto/create-audit.dto.js';
import { CreateParticipantDto } from './dto/create-participant.dto.js';
import { UpsertAuditPlanDto } from './dto/upsert-audit-plan.dto.js';
import { CreateChecklistItemDto } from './dto/create-checklist-item.dto.js';
import { UpsertChecklistResponseDto } from './dto/upsert-checklist-response.dto.js';

interface EvidenceUploadFile {
  buffer: Buffer;
  size: number;
  originalname: string;
}
@Injectable()
export class AuditsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    organizationId: string,
    userId: string,
    programmeId: string,
    dto: CreateAuditDto,
  ) {
    const programme = await this.prisma.auditProgramme.findFirst({
      where: { id: programmeId, organizationId },
      select: { id: true },
    });

    if (!programme) {
      throw new NotFoundException(
        'Audit programme not found in your organization',
      );
    }

    const owner = await this.prisma.user.findFirst({
      where: { id: userId, organizationId },
      select: { id: true },
    });

    if (!owner) {
      throw new BadRequestException(
        'Authenticated audit owner does not belong to your organization',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const referenceCode = await generateReferenceCode(tx, 'AUD');

      return tx.audit.create({
      data: {
        referenceCode,
        organizationId,
        programmeId,
        auditParty: AuditParty.FIRST,
        domain: dto.domain,
        title: dto.title,
        objective: dto.objective,
        scope: dto.scope,
        criteriaReference: dto.criteriaReference,
        criteriaVersion: dto.criteriaVersion,
        auditeeOrganization: dto.auditeeOrganization,
        providerOrganization: dto.providerOrganization,
        location: dto.location,
        ownerUserId: userId,
      },
      include: {
        programme: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true } },
        participants: true,
        plan: true,
      },
      });
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.audit.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      include: {
        programme: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true } },
        _count: { select: { participants: true } },
      },
    });
  }

  async findOne(organizationId: string, id: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id, organizationId },
      include: {
        programme: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true } },
        participants: true,
        plan: true,
        scopeRevisions: true,
      },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    return audit;
  }

  async addParticipant(
    organizationId: string,
    auditId: string,
    dto: CreateParticipantDto,
  ) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    if (dto.userId && (dto.contactName || dto.contactEmail)) {
      throw new BadRequestException(
        'Use either an internal user or an external contact, not both',
      );
    }

    if (!dto.userId && (!dto.contactName || !dto.contactEmail)) {
      throw new BadRequestException(
        'External participants require both contact name and email',
      );
    }

    if (dto.userId) {
      const user = await this.prisma.user.findFirst({
        where: {
          id: dto.userId,
          organizationId,
          status: 'ACTIVE',
        },
        select: { id: true },
      });

      if (!user) {
        throw new BadRequestException(
          'Participant must be an active user in your organization',
        );
      }
    }

    if (dto.role === ParticipantRole.LEAD_AUDITOR) {
      const existingLead = await this.prisma.auditParticipant.findFirst({
        where: {
          auditId,
          organizationId,
          role: ParticipantRole.LEAD_AUDITOR,
        },
        select: { id: true },
      });

      if (existingLead) {
        throw new ConflictException(
          'This audit already has a lead auditor',
        );
      }
    }

    const duplicate = await this.prisma.auditParticipant.findFirst({
      where: {
        auditId,
        organizationId,
        role: dto.role,
        ...(dto.userId
          ? { userId: dto.userId }
          : { contactEmail: dto.contactEmail }),
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        'This participant is already assigned with this role',
      );
    }

    return this.prisma.auditParticipant.create({
      data: {
        organizationId,
        auditId,
        role: dto.role,
        userId: dto.userId,
        contactName: dto.userId ? null : dto.contactName,
        contactEmail: dto.userId ? null : dto.contactEmail,
      },
    });
  }

  async listParticipants(organizationId: string, auditId: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    return this.prisma.auditParticipant.findMany({
      where: { auditId, organizationId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async upsertPlan(
    organizationId: string,
    auditId: string,
    dto: UpsertAuditPlanDto,
  ) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    const start = dto.plannedStart
      ? new Date(dto.plannedStart)
      : undefined;
    const end = dto.plannedEnd
      ? new Date(dto.plannedEnd)
      : undefined;

    const existingPlan = await this.prisma.auditPlan.findUnique({
      where: {
        auditId_organizationId: { auditId, organizationId },
      },
    });

    if (existingPlan && existingPlan.status !== 'DRAFT') {
      throw new ConflictException(
        'Only draft audit plans can be edited',
      );
    }

    const effectiveStart = start ?? existingPlan?.plannedStart;
    const effectiveEnd = end ?? existingPlan?.plannedEnd;

    if (
      effectiveStart &&
      effectiveEnd &&
      effectiveStart > effectiveEnd
    ) {
      throw new BadRequestException(
        'Planned end date cannot be earlier than planned start date',
      );
    }

    return this.prisma.auditPlan.upsert({
      where: {
        auditId_organizationId: { auditId, organizationId },
      },
      create: {
        auditId,
        organizationId,
        plannedStart: start ?? null,
        plannedEnd: end ?? null,
        methods: dto.methods,
        scheduleNotes: dto.scheduleNotes,
      },
      update: {
        ...(start !== undefined && { plannedStart: start }),
        ...(end !== undefined && { plannedEnd: end }),
        ...(dto.methods !== undefined && { methods: dto.methods }),
        ...(dto.scheduleNotes !== undefined && {
          scheduleNotes: dto.scheduleNotes,
        }),
      },
    });
  }

  async getPlan(organizationId: string, auditId: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    return this.prisma.auditPlan.findUnique({
      where: {
        auditId_organizationId: { auditId, organizationId },
      },
    });
  }

  private async ensureAssignedAuditor(
    organizationId: string,
    auditId: string,
    userId: string,
  ) {
    const assignment = await this.prisma.auditParticipant.findFirst({
      where: {
        organizationId,
        auditId,
        userId,
        role: { in: [ParticipantRole.LEAD_AUDITOR, ParticipantRole.AUDITOR] },
      },
      select: { id: true },
    });

    if (!assignment) {
      throw new ForbiddenException(
        'Only auditors assigned to this audit can perform this action',
      );
    }

    const activeUser = await this.prisma.user.findFirst({
      where: { id: userId, organizationId, status: 'ACTIVE' },
      select: { id: true },
    });

    if (!activeUser) {
      throw new ForbiddenException('An active organization user is required');
    }
  }

  async createChecklistItem(
    organizationId: string,
    auditId: string,
    userId: string,
    dto: CreateChecklistItemDto,
  ) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    await this.ensureAssignedAuditor(organizationId, auditId, userId);

    return this.prisma.$transaction(async (tx) => {
      const referenceCode = await generateReferenceCode(tx, 'CHK');

      return tx.auditChecklistItem.create({
      data: {
        referenceCode,
        organizationId,
        auditId,
        section: dto.section,
        question: dto.question,
        criteriaReference: dto.criteriaReference,
        sortOrder: dto.sortOrder ?? 0,
        isRequired: dto.isRequired ?? true,
      },
      });
    });
  }

  async listChecklistItems(organizationId: string, auditId: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    return this.prisma.auditChecklistItem.findMany({
      where: { auditId, organizationId },
      include: {
        auditChecklistResponse: {
          include: {
            evaluator: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async upsertChecklistResponse(
    organizationId: string,
    auditId: string,
    itemId: string,
    userId: string,
    dto: UpsertChecklistResponseDto,
  ) {
    const item = await this.prisma.auditChecklistItem.findFirst({
      where: { id: itemId, auditId, organizationId },
      select: { id: true },
    });

    if (!item) {
      throw new NotFoundException('Checklist item not found');
    }

    await this.ensureAssignedAuditor(organizationId, auditId, userId);

    return this.prisma.auditChecklistResponse.upsert({
      where: {
        checklistItemId_auditId_organizationId: {
          checklistItemId: itemId,
          auditId,
          organizationId,
        },
      },
      create: {
        organizationId,
        auditId,
        checklistItemId: itemId,
        status: dto.status,
        notes: dto.notes,
        evaluatedByUserId: userId,
        evaluatedAt: new Date(),
      },
      update: {
        status: dto.status,
        ...(dto.notes !== undefined && { notes: dto.notes }),
        evaluatedByUserId: userId,
        evaluatedAt: new Date(),
      },
      include: {
        evaluator: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async getChecklistResponse(
    organizationId: string,
    auditId: string,
    itemId: string,
  ) {
    const item = await this.prisma.auditChecklistItem.findFirst({
      where: { id: itemId, auditId, organizationId },
      select: { id: true },
    });

    if (!item) {
      throw new NotFoundException('Checklist item not found');
    }

    return this.prisma.auditChecklistResponse.findUnique({
      where: {
        checklistItemId_auditId_organizationId: {
          checklistItemId: itemId,
          auditId,
          organizationId,
        },
      },
      include: {
        evaluator: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  private getEvidenceStorageDirectory() {
    return resolve(process.cwd(), '..', 'uploads', 'evidence');
  }

  private detectEvidenceMimeType(buffer: Buffer): string | null {
    if (buffer.length >= 5 && buffer.subarray(0, 5).toString() === '%PDF-') {
      return 'application/pdf';
    }

    if (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return 'image/jpeg';
    }

    if (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      )
    ) {
      return 'image/png';
    }

    return null;
  }

  async uploadEvidence(
    organizationId: string,
    auditId: string,
    userId: string,
    file: EvidenceUploadFile,
    checklistItemId?: string,
  ) {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new BadRequestException('A valid evidence file is required');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('Maximum evidence file size is 10 MB');
    }

    await this.ensureAssignedAuditor(organizationId, auditId, userId);

    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    if (checklistItemId) {
      const item = await this.prisma.auditChecklistItem.findFirst({
        where: { id: checklistItemId, auditId, organizationId },
        select: { id: true },
      });

      if (!item) {
        throw new BadRequestException(
          'Checklist item does not belong to this audit',
        );
      }
    }

    const mimeType = this.detectEvidenceMimeType(file.buffer);

    if (!mimeType) {
      throw new BadRequestException(
        'Only valid PDF, JPEG and PNG files are accepted',
      );
    }

    const extensionByMime: Record<string, string> = {
      'application/pdf': 'pdf',
      'image/jpeg': 'jpg',
      'image/png': 'png',
    };

    const storageKey = `${randomUUID()}.${extensionByMime[mimeType]}`;
    const storageDirectory = this.getEvidenceStorageDirectory();
    const storagePath = resolve(storageDirectory, storageKey);

    const originalFileName = file.originalname
      .replace(/[\\/\u0000-\u001f\u007f]/g, '_')
      .slice(0, 255);

    const sha256 = createHash('sha256')
      .update(file.buffer)
      .digest('hex');

    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, file.buffer, { flag: 'wx' });

    try {
      return await this.prisma.$transaction(async (tx) => {
        const referenceCode = await generateReferenceCode(tx, 'EVD');

        return tx.evidence.create({
        data: {
          referenceCode,
          organizationId,
          auditId,
          checklistItemId: checklistItemId || null,
          uploadedByUserId: userId,
          originalFileName,
          storageKey,
          mimeType,
          sizeBytes: file.size,
          sha256,
        },
        select: {
          id: true,
          auditId: true,
          checklistItemId: true,
          originalFileName: true,
          mimeType: true,
          sizeBytes: true,
          sha256: true,
          createdAt: true,
          referenceCode: true,
        },
        });
      });
    } catch (error) {
      await unlink(storagePath).catch(() => undefined);
      throw error;
    }
  }

  async listEvidence(organizationId: string, auditId: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, organizationId },
      select: { id: true },
    });

    if (!audit) {
      throw new NotFoundException('Audit not found');
    }

    return this.prisma.evidence.findMany({
      where: { auditId, organizationId },
      select: {
        id: true,
        referenceCode: true,
        checklistItemId: true,
        originalFileName: true,
        mimeType: true,
        sizeBytes: true,
        sha256: true,
        createdAt: true,
        uploadedBy: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getEvidenceForDownload(
    organizationId: string,
    auditId: string,
    evidenceId: string,
  ) {
    const evidence = await this.prisma.evidence.findFirst({
      where: { id: evidenceId, auditId, organizationId },
    });

    if (!evidence) {
      throw new NotFoundException('Evidence not found');
    }

    if (!/^[0-9a-f-]{36}\.(pdf|jpg|png)$/i.test(evidence.storageKey)) {
      throw new NotFoundException('Evidence file is unavailable');
    }

    const storagePath = resolve(
      this.getEvidenceStorageDirectory(),
      evidence.storageKey,
    );

    try {
      await access(storagePath);
    } catch {
      throw new NotFoundException('Evidence file is missing from storage');
    }

    return { evidence, storagePath };
  }}