import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { RequirePermissions } from '../auth/decorators/permissions.decorator.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto.js';
import { CreateInvitationDto } from './dto/create-invitation.dto.js';
import { InvitationsService } from './invitations.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    organizationId: string;
    email: string;
  };
}

@ApiTags('Invitations')
@Controller()
export class InvitationsController {
  constructor(
    private readonly invitationsService: InvitationsService,
  ) {}

  @Post('organizations/invitations')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('users.invite')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an organization user invitation' })
  createInvitation(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateInvitationDto,
  ) {
    return this.invitationsService.createInvitation(
      request.user.organizationId,
      request.user.userId,
      dto,
    );
  }

  @Get('organizations/invitations')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('users.read')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List organization invitations' })
  listInvitations(@Req() request: AuthenticatedRequest) {
    return this.invitationsService.listInvitations(
      request.user.organizationId,
    );
  }

  @Post('organizations/invitations/:id/revoke')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('users.invite')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a pending organization invitation' })
  revokeInvitation(
    @Req() request: AuthenticatedRequest,
    @Param('id') invitationId: string,
  ) {
    return this.invitationsService.revokeInvitation(
      request.user.organizationId,
      invitationId,
    );
  }

  @Post('invitations/accept')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Accept an invitation and create a user account' })
  acceptInvitation(@Body() dto: AcceptInvitationDto) {
    return this.invitationsService.acceptInvitation(dto);
  }
}