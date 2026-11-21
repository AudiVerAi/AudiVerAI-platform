import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { AuthService, UserProfile } from '../../../core/services/auth.service';
import {
  Organization,
  OrganizationInvitation,
  OrganizationService,
  OrganizationUser,
} from '../../../core/services/organization.service';

@Component({
  selector: 'app-organization',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './organization.html',
  styleUrl: './organization.scss',
})
export class OrganizationPage implements OnInit {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly organizationService = inject(OrganizationService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  profile: UserProfile | null = this.authService.getCachedProfile();
  organization: Organization | null = null;
  users: OrganizationUser[] = [];
  invitations: OrganizationInvitation[] = [];

  organizationLoading = true;
  usersLoading = true;
  invitationsLoading = true;

  organizationError = '';
  usersError = '';
  invitationsError = '';
  formError = '';
  successMessage = '';

  invitationEmail = '';
  invitationRole: 'Auditor' | 'Reviewer' = 'Auditor';
  creatingInvitation = false;
  revokingInvitationId: string | null = null;

  ngOnInit(): void {
    if (this.profile) {
      this.loadOrganizationData();
      return;
    }

    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.profile = profile;
        this.changeDetector.markForCheck();
        this.loadOrganizationData();
      },
      error: () => {
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      },
    });
  }

  private loadOrganizationData(): void {
    this.organizationService.getOrganization().subscribe({
      next: (organization) => {
        this.organization = organization;
        this.organizationLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.organizationError = this.getErrorMessage(error);
        this.organizationLoading = false;
        this.changeDetector.markForCheck();
      },
    });

    this.organizationService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.usersLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.usersError = this.getErrorMessage(error);
        this.usersLoading = false;
        this.changeDetector.markForCheck();
      },
    });

    this.organizationService.getInvitations().subscribe({
      next: (invitations) => {
        this.invitations = invitations;
        this.invitationsLoading = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.invitationsError = this.getErrorMessage(error);
        this.invitationsLoading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  createInvitation(): void {
    this.formError = '';
    this.successMessage = '';

    const email = this.invitationEmail.trim().toLowerCase();

    if (!email) {
      this.formError = 'Enter an email address.';
      this.changeDetector.markForCheck();
      return;
    }

    if (this.creatingInvitation) {
      return;
    }

    this.creatingInvitation = true;
    this.changeDetector.markForCheck();

    this.organizationService.createInvitation({
      email,
      roleName: this.invitationRole,
    }).pipe(
      finalize(() => {
        this.creatingInvitation = false;
        this.changeDetector.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.invitationEmail = '';
        this.invitationRole = 'Auditor';
        this.successMessage =
          'Invitation created. Email delivery is not configured yet.';
        this.changeDetector.markForCheck();
        this.loadInvitations();
      },
      error: (error) => {
        this.formError = this.getErrorMessage(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  revokeInvitation(invitation: OrganizationInvitation): void {
    if (invitation.status !== 'PENDING' || this.revokingInvitationId) {
      return;
    }

    this.revokingInvitationId = invitation.id;
    this.successMessage = '';
    this.formError = '';
    this.changeDetector.markForCheck();

    this.organizationService.revokeInvitation(invitation.id).pipe(
      finalize(() => {
        this.revokingInvitationId = null;
        this.changeDetector.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.successMessage = 'Invitation revoked.';
        this.changeDetector.markForCheck();
        this.loadInvitations();
      },
      error: (error) => {
        this.formError = this.getErrorMessage(error);
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadInvitations(): void {
    this.organizationService.getInvitations().subscribe({
      next: (invitations) => {
        this.invitations = invitations;
        this.invitationsLoading = false;
        this.invitationsError = '';
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        this.invitationsError = this.getErrorMessage(error);
        this.invitationsLoading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  private getErrorMessage(error: any): string {
    if (error?.status === 403) {
      return 'You do not have permission to access this information.';
    }

    if (error?.status === 401) {
      return 'Your session has expired. Please sign in again.';
    }

    return error?.error?.message || 'Unable to load this information. Please try again.';
  }

  signOut(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      },
    });
  }
}