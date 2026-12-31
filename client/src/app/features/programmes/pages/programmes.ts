import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  AuditProgramme,
  ProgrammeService,
} from '../../../core/services/programme.service';

@Component({
  selector: 'app-programmes-page',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink],
  templateUrl: './programmes.html',
  styleUrl: './programmes.scss',
})
export class ProgrammesPage implements OnInit {
  private readonly programmeService = inject(ProgrammeService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);

  programmes: AuditProgramme[] = [];
  loading = true;
  errorMessage = '';
  successMessage = '';

  get totalAudits(): number {
    return this.programmes.reduce(
      (total, programme) => total + (programme._count?.audits ?? 0),
      0,
    );
  }

  countByStatus(status: string): number {
    return this.programmes.filter(
      (programme) => programme.status === status,
    ).length;
  }

  ngOnInit(): void {
    this.loadProgrammes();
  }

  loadProgrammes(): void {
    this.loading = true;
    this.errorMessage = '';

    this.programmeService
      .getProgrammes()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (programmes) => {
          this.programmes = programmes;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error?.status === 401
              ? 'Your session has expired. Please sign in again.'
              : error?.status === 403
                ? 'You do not have permission to view audit programmes.'
                : error?.error?.message ||
                  'Unable to load audit programmes. Please try again.';
          this.cdr.markForCheck();
        },
      });
  }

  createProgramme(): void {
    this.router.navigate(['/programmes/new']);
  }

  openProgramme(programme: AuditProgramme): void {
    this.router.navigate(['/programmes', programme.id]);
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replaceAll('_', '-');
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
