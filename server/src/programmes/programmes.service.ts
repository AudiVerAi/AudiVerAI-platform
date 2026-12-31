import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { generateReferenceCode } from '../common/reference-code.js';
import { CreateProgrammeDto } from './dto/create-programme.dto.js';
import { UpdateProgrammeDto } from './dto/update-programme.dto.js';

@Injectable()
export class ProgrammesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, dto: CreateProgrammeDto) {
    const periodStart = new Date(dto.periodStart);
    const periodEnd = new Date(dto.periodEnd);

    if (periodStart > periodEnd) {
      throw new BadRequestException(
        'Programme end date must be on or after its start date',
      );
    }

    if (dto.managerUserId) {
      await this.validateManager(organizationId, dto.managerUserId);
    }

    return this.prisma.$transaction(async (tx) => {
      const referenceCode = await generateReferenceCode(tx, 'PRG');

      return tx.auditProgramme.create({
      data: {
        referenceCode,
        organizationId,
        name: dto.name,
        description: dto.description,
        objectives: dto.objectives,
        periodStart,
        periodEnd,
        managerUserId: dto.managerUserId,
        coverage: dto.coverage?.length
          ? {
              create: dto.coverage.map((item) => ({
                organizationId,
                process: item.process,
                function: item.function,
                site: item.site,
                riskContext: item.riskContext,
                coverageRationale: item.coverageRationale,
              })),
            }
          : undefined,
      },
      include: {
        coverage: true,
        _count: {
          select: { audits: true },
        },
      },
      });
    });
  }

  async findAll(organizationId: string) {
    return this.prisma.auditProgramme.findMany({
      where: { organizationId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { audits: true },
        },
      },
    });
  }

  async findOne(organizationId: string, id: string) {
    const programme = await this.prisma.auditProgramme.findFirst({
      where: { id, organizationId },
      include: {
        coverage: true,
        _count: {
          select: { audits: true },
        },
      },
    });

    if (!programme) {
      throw new NotFoundException('Audit programme not found');
    }

    return programme;
  }

  async update(
    organizationId: string,
    id: string,
    dto: UpdateProgrammeDto,
  ) {
    const existing = await this.findOne(organizationId, id);

    const periodStart = dto.periodStart
      ? new Date(dto.periodStart)
      : existing.periodStart;

    const periodEnd = dto.periodEnd
      ? new Date(dto.periodEnd)
      : existing.periodEnd;

    if (periodStart > periodEnd) {
      throw new BadRequestException(
        'Programme end date must be on or after its start date',
      );
    }

    if (dto.managerUserId !== undefined) {
      await this.validateManager(organizationId, dto.managerUserId);
    }

    return this.prisma.auditProgramme.update({
      where: {
        id_organizationId: { id, organizationId },
      },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.objectives !== undefined
          ? { objectives: dto.objectives }
          : {}),
        ...(dto.periodStart !== undefined ? { periodStart } : {}),
        ...(dto.periodEnd !== undefined ? { periodEnd } : {}),
        ...(dto.managerUserId !== undefined
          ? { managerUserId: dto.managerUserId }
          : {}),
        ...(dto.coverage !== undefined
          ? {
              coverage: {
                deleteMany: {},
                ...(dto.coverage.length > 0
                  ? {
                      create: dto.coverage.map((item) => ({
                        organizationId,
                        process: item.process,
                        function: item.function,
                        site: item.site,
                        riskContext: item.riskContext,
                        coverageRationale: item.coverageRationale,
                      })),
                    }
                  : {}),
              },
            }
          : {}),
      },
      include: {
        coverage: true,
        _count: {
          select: { audits: true },
        },
      },
    });
  }

  private async validateManager(
    organizationId: string,
    managerUserId: string,
  ) {
    const manager = await this.prisma.user.findFirst({
      where: {
        id: managerUserId,
        organizationId,
      },
      select: { id: true },
    });

    if (!manager) {
      throw new BadRequestException(
        'Programme manager must belong to your organization',
      );
    }
  }
}
