import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  CreateProgrammeRequest,
  ProgrammeService,
} from '../../../core/services/programme.service';
import {
  OrganizationService,
  OrganizationUser,
} from '../../../core/services/organization.service';

@Component({
  selector: 'app-create-programme-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-programme.html',
  styleUrl: './create-programme.scss',
})
export class CreateProgrammePage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly programmeService = inject(ProgrammeService);
  private readonly organizationService = inject(OrganizationService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  users: OrganizationUser[] = [];
  loadingUsers = true;
  saving = false;
  errorMessage = '';
  userLoadError = '';

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(191)]],
    description: [''],
    objectives: [''],
    periodStart: ['', Validators.required],
    periodEnd: ['', Validators.required],
    managerUserId: [''],
    coverage: this.fb.array([]),
  });

  get coverage(): FormArray {
    return this.form.get('coverage') as FormArray;
  }

  ngOnInit(): void {
    this.loadUsers();
    this.addCoverage();
  }

  loadUsers(): void {
    this.loadingUsers = true;
    this.userLoadError = '';

    this.organizationService
      .getUsers()
      .pipe(
        finalize(() => {
          this.loadingUsers = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (users) => {
          this.users = users.filter((user) => user.status === 'ACTIVE');
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.userLoadError =
            error?.status === 403
              ? 'You do not have permission to view organization members. You can still create the programme without assigning a manager.'
              : 'Unable to load organization members. You can still create the programme without assigning a manager.';
          this.cdr.markForCheck();
        },
      });
  }

  addCoverage(): void {
    this.coverage.push(
      this.fb.group({
        process: [''],
        function: [''],
        site: [''],
        riskContext: [''],
        coverageRationale: [''],
      }),
    );
  }

  removeCoverage(index: number): void {
    this.coverage.removeAt(index);
  }

  cancel(): void {
    this.router.navigate(['/programmes']);
  }

  submit(): void {
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Please complete the required fields.';
      return;
    }

    const start = this.form.controls.periodStart.value;
    const end = this.form.controls.periodEnd.value;

    if (!start || !end || end < start) {
      this.errorMessage = 'The audit period end date must be on or after the start date.';
      return;
    }

    const value = this.form.getRawValue();

    type CoverageFormValue = {
      process: string;
      function: string;
      site: string;
      riskContext: string;
      coverageRationale: string;
    };

    const coverageValues = value.coverage as CoverageFormValue[];

    const coverage = coverageValues
      .map((item) => ({
        process: item.process?.trim() || undefined,
        function: item.function?.trim() || undefined,
        site: item.site?.trim() || undefined,
        riskContext: item.riskContext?.trim() || undefined,
        coverageRationale: item.coverageRationale?.trim() || undefined,
      }))
      .filter((item) =>
        Object.values(item).some((field) => field !== undefined),
      );
    const request: CreateProgrammeRequest = {
      name: value.name!.trim(),
      description: value.description?.trim() || undefined,
      objectives: value.objectives?.trim() || undefined,
      periodStart: start,
      periodEnd: end,
      managerUserId: value.managerUserId || undefined,
      coverage,
    };

    this.saving = true;

    this.programmeService
      .createProgramme(request)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (programme) => {
          this.router.navigate(['/programmes', programme.id]);
        },
        error: (error) => {
          this.errorMessage =
            error?.error?.message ||
            'Unable to create the programme. Please check your details and try again.';
          this.cdr.markForCheck();
        },
      });
  }
}
