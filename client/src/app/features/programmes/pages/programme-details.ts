import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  AuditProgramme,
  ProgrammeService,
} from '../../../core/services/programme.service';
import {
  OrganizationService,
  OrganizationUser,
} from '../../../core/services/organization.service';

@Component({
  selector: 'app-programme-details',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './programme-details.html',
  styleUrl: './programme-details.scss',
})
export class ProgrammeDetailsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly programmeService = inject(ProgrammeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly cdr = inject(ChangeDetectorRef);

  programme: AuditProgramme | null = null;
  organizationUsers: OrganizationUser[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.errorMessage = 'Programme ID is missing.';
      this.loading = false;
      return;
    }

    this.organizationService.getUsers().subscribe({
      next: (users) => {
        this.organizationUsers = users;
        this.cdr.markForCheck();
      },
      error: () => {
        this.organizationUsers = [];
        this.cdr.markForCheck();
      },
    });

    this.programmeService
      .getProgramme(id)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (programme) => {
          this.programme = programme;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error?.status === 401
              ? 'Your session has expired. Please sign in again.'
              : error?.status === 403
                ? 'You do not have permission to view this programme.'
                : error?.status === 404
                  ? 'The requested programme was not found.'
                  : error?.error?.message ||
                    'Unable to load programme details. Please try again.';
          this.cdr.markForCheck();
        },
      });
  }

  getManagerDisplay(): string {
    if (!this.programme?.managerUserId) {
      return 'Not assigned';
    }

    const manager = this.organizationUsers.find(
      (user) => user.id === this.programme?.managerUserId,
    );

    if (!manager) {
      return 'Manager details unavailable';
    }

    return `${manager.name} — ${manager.referenceCode}`;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replaceAll('_', '-');
  }

  goBack(): void {
    this.router.navigate(['/programmes']);
  }
}
