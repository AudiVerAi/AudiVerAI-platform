import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { InvitationsController } from './invitations.controller.js';
import { InvitationsService } from './invitations.service.js';
import { OrganizationsController } from './organizations.controller.js';
import { OrganizationsService } from './organizations.service.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [
    OrganizationsController,
    InvitationsController,
  ],
  providers: [
    OrganizationsService,
    InvitationsService,
  ],
  exports: [
    OrganizationsService,
    InvitationsService,
  ],
})
export class OrganizationsModule {}