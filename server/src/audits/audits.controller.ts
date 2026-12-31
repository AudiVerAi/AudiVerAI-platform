import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import type { Response } from 'express';
import { createReadStream } from 'node:fs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { RequirePermissions } from '../auth/decorators/permissions.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { CreateAuditDto } from './dto/create-audit.dto.js';
import { CreateParticipantDto } from './dto/create-participant.dto.js';
import { UpsertAuditPlanDto } from './dto/upsert-audit-plan.dto.js';
import { CreateChecklistItemDto } from './dto/create-checklist-item.dto.js';
import { UpsertChecklistResponseDto } from './dto/upsert-checklist-response.dto.js';
import { AuditsService } from './audits.service.js';


interface EvidenceUploadFile {
  buffer: Buffer;
  originalname: string;
  size: number;
}
interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    organizationId: string;
    email: string;
  };
}

@ApiTags('Audits')
@ApiBearerAuth()
@Controller()
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Post('programmes/:programmeId/audits')
  @RequirePermissions('audits.create')
  @ApiOperation({ summary: 'Create a first-party audit under a programme' })
  create(
    @Req() request: AuthenticatedRequest,
    @Param('programmeId') programmeId: string,
    @Body() dto: CreateAuditDto,
  ) {
    return this.auditsService.create(
      request.user.organizationId,
      request.user.userId,
      programmeId,
      dto,
    );
  }

  @Get('audits')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'List organization audits' })
  findAll(@Req() request: AuthenticatedRequest) {
    return this.auditsService.findAll(request.user.organizationId);
  }

  @Get('audits/:id')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'Get audit details' })
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.auditsService.findOne(
      request.user.organizationId,
      id,
    );
  }

  @Post('audits/:id/participants')
  @RequirePermissions('audits.assign')
  @ApiOperation({ summary: 'Assign a participant to an audit' })
  addParticipant(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: CreateParticipantDto,
  ) {
    return this.auditsService.addParticipant(
      request.user.organizationId,
      id,
      dto,
    );
  }

  @Get('audits/:id/participants')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'List audit participants' })
  listParticipants(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.auditsService.listParticipants(
      request.user.organizationId,
      id,
    );
  }

  @Put('audits/:id/plan')
  @RequirePermissions('audits.update')
  @ApiOperation({ summary: 'Create or update a draft audit plan' })
  upsertPlan(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpsertAuditPlanDto,
  ) {
    return this.auditsService.upsertPlan(
      request.user.organizationId,
      id,
      dto,
    );
  }

  @Get('audits/:id/plan')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'Get audit plan' })
  getPlan(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.auditsService.getPlan(
      request.user.organizationId,
      id,
    );
  }

  @Post('audits/:id/checklist-items')
  @RequirePermissions('audits.update')
  @ApiOperation({ summary: 'Add a checklist question to an audit' })
  createChecklistItem(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: CreateChecklistItemDto,
  ) {
    return this.auditsService.createChecklistItem(
      request.user.organizationId,
      id,
      request.user.userId,
      dto,
    );
  }

  @Get('audits/:id/checklist-items')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'List audit checklist questions and responses' })
  listChecklistItems(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.auditsService.listChecklistItems(
      request.user.organizationId,
      id,
    );
  }

  @Put('audits/:id/checklist-items/:itemId/response')
  @RequirePermissions('audits.update')
  @ApiOperation({ summary: 'Submit or update a checklist evaluation' })
  upsertChecklistResponse(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpsertChecklistResponseDto,
  ) {
    return this.auditsService.upsertChecklistResponse(
      request.user.organizationId,
      id,
      itemId,
      request.user.userId,
      dto,
    );
  }

  @Get('audits/:id/checklist-items/:itemId/response')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'Get a checklist evaluation' })
  getChecklistResponse(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
  ) {
    return this.auditsService.getChecklistResponse(
      request.user.organizationId,
      id,
      itemId,
    );
  }

  @Post('audits/:id/evidence')
  @RequirePermissions('audits.update')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    }),
  )
  @ApiOperation({ summary: 'Upload evidence to an audit' })
  uploadEvidence(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @UploadedFile() file: EvidenceUploadFile,
    @Body('checklistItemId') checklistItemId?: string,
  ) {
    return this.auditsService.uploadEvidence(
      request.user.organizationId,
      id,
      request.user.userId,
      file,
      checklistItemId,
    );
  }

  @Get('audits/:id/evidence')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'List evidence attached to an audit' })
  listEvidence(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.auditsService.listEvidence(
      request.user.organizationId,
      id,
    );
  }

  @Get('audits/:id/evidence/:evidenceId/download')
  @RequirePermissions('audits.read')
  @ApiOperation({ summary: 'Download an audit evidence file' })
  async downloadEvidence(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('evidenceId') evidenceId: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.auditsService.getEvidenceForDownload(
      request.user.organizationId,
      id,
      evidenceId,
    );

    const safeFilename = result.evidence.originalFileName
      .replace(/["\\\r\n]/g, '_');

    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeFilename}"`,
    );
    response.setHeader('X-Content-Type-Options', 'nosniff');

    return new StreamableFile(createReadStream(result.storagePath), {
      type: result.evidence.mimeType,
      length: result.evidence.sizeBytes,
    });
  }}