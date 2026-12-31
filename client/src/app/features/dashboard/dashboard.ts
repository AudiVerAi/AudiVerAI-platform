import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

interface ProgrammeRecord {
  id: string;
  referenceCode: string;
  name: string;
  status: string;
  periodStart: string;
  periodEnd: string;
  _count?: { audits: number };
}

interface AuditRecord {
  id: string;
  referenceCode: string;
  title: string;
  domain: string;
  status: 'DRAFT' | 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  programme?: { name: string };
}

interface OrganizationMember {
  id: string;
  name: string;
  email: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);

  protected readonly profile = this.authService.getCachedProfile();

  protected programmes: ProgrammeRecord[] = [];
  protected audits: AuditRecord[] = [];
  protected members: OrganizationMember[] = [];
  protected loading = true;
  protected loadError = false;
  protected lastUpdated = new Date();

  protected get totalAudits(): number {
    return this.audits.length;
  }

  protected get scheduledAudits(): number {
    return this.audits.filter(a => a.status === 'PLANNED').length;
  }

  protected get inProgressAudits(): number {
    return this.audits.filter(a => a.status === 'IN_PROGRESS').length;
  }

  protected get completedAudits(): number {
    return this.audits.filter(a => a.status === 'COMPLETED').length;
  }

  protected get draftAudits(): number {
    return this.audits.filter(a => a.status === 'DRAFT').length;
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  protected loadDashboard(): void {
    this.loading = true;
    this.loadError = false;

    forkJoin({
      programmes: this.http.get<ProgrammeRecord[]>('http://localhost:3000/api/programmes')
        .pipe(timeout(6000), catchError(() => {
          this.loadError = true;
          return of([] as ProgrammeRecord[]);
        })),
      audits: this.http.get<AuditRecord[]>('http://localhost:3000/api/audits')
        .pipe(timeout(6000), catchError(() => {
          this.loadError = true;
          return of([] as AuditRecord[]);
        })),
      members: this.http.get<OrganizationMember[]>('http://localhost:3000/api/organizations/users')
        .pipe(timeout(6000), catchError(() => {
          this.loadError = true;
          return of([] as OrganizationMember[]);
        })),
    }).subscribe({
      next: data => {
        this.programmes = data.programmes;
        this.audits = data.audits;
        this.members = data.members;
        this.lastUpdated = new Date();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadError = true;
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  protected statusClass(status: string): string {
    return status.toLowerCase().replace(/_/g, '-');
  }

  protected signOut(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      },
    });
  }
}


