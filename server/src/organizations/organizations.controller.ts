import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { RequirePermissions } from '../auth/decorators/permissions.decorator.js';
import { OrganizationsService } from './organizations.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    organizationId: string;
    email: string;
  };
}

@ApiTags('Organizations')
@ApiBearerAuth()
@Controller('organizations')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
  ) {}

  @Get('me')
  @RequirePermissions('organization.read')
  @ApiOperation({ summary: 'Get the authenticated user organization' })
  getMyOrganization(@Req() request: AuthenticatedRequest) {
    return this.organizationsService.getMyOrganization(
      request.user.organizationId,
    );
  }

  @Get('users')
  @RequirePermissions('users.read')
  @ApiOperation({ summary: 'List users in the authenticated organization' })
  listOrganizationUsers(@Req() request: AuthenticatedRequest) {
    return this.organizationsService.listOrganizationUsers(
      request.user.organizationId,
    );
  }
}
