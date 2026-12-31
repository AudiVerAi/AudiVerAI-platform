import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { RequirePermissions } from '../auth/decorators/permissions.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { CreateProgrammeDto } from './dto/create-programme.dto.js';
import { UpdateProgrammeDto } from './dto/update-programme.dto.js';
import { ProgrammesService } from './programmes.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    organizationId: string;
    email: string;
  };
}

@ApiTags('Audit Programmes')
@ApiBearerAuth()
@Controller('programmes')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProgrammesController {
  constructor(private readonly programmesService: ProgrammesService) {}

  @Post()
  @RequirePermissions('audit_programmes.create')
  @ApiOperation({ summary: 'Create an audit programme' })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateProgrammeDto,
  ) {
    return this.programmesService.create(
      request.user.organizationId,
      dto,
    );
  }

  @Get()
  @RequirePermissions('audit_programmes.read')
  @ApiOperation({ summary: 'List audit programmes' })
  findAll(@Req() request: AuthenticatedRequest) {
    return this.programmesService.findAll(
      request.user.organizationId,
    );
  }

  @Get(':id')
  @RequirePermissions('audit_programmes.read')
  @ApiOperation({ summary: 'Get an audit programme' })
  findOne(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.programmesService.findOne(
      request.user.organizationId,
      id,
    );
  }

  @Patch(':id')
  @RequirePermissions('audit_programmes.update')
  @ApiOperation({ summary: 'Update an audit programme' })
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateProgrammeDto,
  ) {
    return this.programmesService.update(
      request.user.organizationId,
      id,
      dto,
    );
  }
}
