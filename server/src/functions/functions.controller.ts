import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { RequirePermissions } from '../auth/decorators/permissions.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { CreateFunctionDto } from './dto/create-function.dto.js';
import { CreateFunctionRepresentativeAssignmentDto } from './dto/create-function-representative-assignment.dto.js';
import { ChangeFunctionPrimaryDto } from './dto/change-function-primary.dto.js';
import { EndFunctionRepresentativeAssignmentDto } from './dto/end-function-representative-assignment.dto.js';
import { ReplaceFunctionRepresentativeAssignmentDto } from './dto/replace-function-representative-assignment.dto.js';
import { ListFunctionRepresentativesHistoryDto } from './dto/list-function-representatives-history.dto.js';
import { ListFunctionsDto } from './dto/list-functions.dto.js';
import { UpdateFunctionStatusDto } from './dto/update-function-status.dto.js';
import { UpdateFunctionDto } from './dto/update-function.dto.js';
import { FunctionsService } from './functions.service.js';

interface AuthenticatedRequest extends Request {
  user: { userId: string; organizationId: string; email: string };
}

@ApiTags('Functions')
@ApiBearerAuth()
@Controller('functions')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class FunctionsController {
  constructor(private readonly functionsService: FunctionsService) {}

  @Post()
  @RequirePermissions('functions.create')
  @ApiOperation({ summary: 'Create an organization function' })
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateFunctionDto,
  ) {
    return this.functionsService.create(request.user.organizationId, dto);
  }

  @Get()
  @RequirePermissions('functions.view')
  @ApiOperation({ summary: 'List organization functions' })
  findAll(
    @Req() request: AuthenticatedRequest,
    @Query() query: ListFunctionsDto,
  ) {
    return this.functionsService.findAll(request.user.organizationId, query);
  }

  @Get(':id')
  @RequirePermissions('functions.view')
  @ApiOperation({ summary: 'Get an organization function' })
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.functionsService.findOne(request.user.organizationId, id);
  }

  @Patch(':id')
  @RequirePermissions('functions.update')
  @ApiOperation({ summary: 'Update function details or parent' })
  update(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateFunctionDto,
  ) {
    return this.functionsService.update(request.user.organizationId, id, dto);
  }

  @Patch(':id/status')
  @RequirePermissions('functions.change_status')
  @ApiOperation({ summary: 'Activate or deactivate a function' })
  updateStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateFunctionStatusDto,
  ) {
    return this.functionsService.updateStatus(
      request.user.organizationId,
      id,
      dto.status,
    );
  }

  @Get(':functionId/representatives')
  @RequirePermissions('functions.view')
  findRepresentatives(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string) {
    return this.functionsService.listRepresentatives(request.user.organizationId, functionId);
  }

  @Get(':functionId/representatives/history')
  @RequirePermissions('functions.view')
  findRepresentativeHistory(
    @Req() request: AuthenticatedRequest,
    @Param('functionId') functionId: string,
    @Query() query: ListFunctionRepresentativesHistoryDto,
  ) {
    return this.functionsService.listRepresentatives(request.user.organizationId, functionId, true, query.from, query.to);
  }

  @Post(':functionId/representatives')
  @RequirePermissions('functions.assign_representatives')
  assignRepresentative(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string, @Body() dto: CreateFunctionRepresentativeAssignmentDto) {
    return this.functionsService.assignRepresentative(request.user.organizationId, functionId, request.user.userId, dto);
  }

  @Put(':functionId/representatives/primary')
  @RequirePermissions('functions.assign_representatives')
  changePrimary(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string, @Body() dto: ChangeFunctionPrimaryDto) {
    return this.functionsService.changePrimary(request.user.organizationId, functionId, request.user.userId, dto);
  }

  @Patch(':functionId/representatives/:assignmentId/end')
  @RequirePermissions('functions.assign_representatives')
  endRepresentative(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string, @Param('assignmentId') assignmentId: string, @Body() dto: EndFunctionRepresentativeAssignmentDto) {
    return this.functionsService.endRepresentative(request.user.organizationId, functionId, assignmentId, request.user.userId, dto.effectiveTo);
  }

  @Post(':functionId/representatives/:assignmentId/replace')
  @RequirePermissions('functions.assign_representatives')
  replaceRepresentative(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string, @Param('assignmentId') assignmentId: string, @Body() dto: ReplaceFunctionRepresentativeAssignmentDto) {
    return this.functionsService.replaceRepresentative(request.user.organizationId, functionId, assignmentId, request.user.userId, dto);
  }

  @Post(':functionId/representatives/:assignmentId/cancel')
  @RequirePermissions('functions.assign_representatives')
  cancelRepresentative(@Req() request: AuthenticatedRequest, @Param('functionId') functionId: string, @Param('assignmentId') assignmentId: string) {
    return this.functionsService.cancelRepresentative(request.user.organizationId, functionId, assignmentId, request.user.userId);
  }
}
