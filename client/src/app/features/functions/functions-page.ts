import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrganizationService, OrganizationUser } from '../../core/services/organization.service';
import {
  FunctionRepresentativeAssignment,
  FunctionRepresentativeType,
  FunctionHierarchyFilter,
  FunctionRecord,
  FunctionStatus,
  FunctionsService,
} from '../../core/services/functions.service';

@Component({
  selector: 'app-functions-page',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './functions-page.html',
  styleUrl: './functions-page.scss',
})
export class FunctionsPage implements OnInit {
  private readonly functionsService = inject(FunctionsService);
  private readonly auth = inject(AuthService);
  private readonly organizationService = inject(OrganizationService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  functions: FunctionRecord[] = [];
  parentChoices: FunctionRecord[] = [];
  parentChoicesLoaded = false;
  selected: FunctionRecord | null = null;
  loading = false;
  saving = false;
  editing = false;
  creating = false;
  changingStatus = false;
  statusConfirmation = false;
  errorMessage = '';
  successMessage = '';
  search = '';
  statusFilter: FunctionStatus | '' = '';
  hierarchyFilter: FunctionHierarchyFilter = 'all';
  representatives: FunctionRepresentativeAssignment[] = [];
  representativeUsers: OrganizationUser[] = [];
  representativesLoading = false;
  representativesSaving = false;
  showRepresentativeHistory = false;
  representativeUserId = '';
  representativeType: FunctionRepresentativeType = 'PRIMARY';
  representativeFrom = new Date().toISOString().slice(0, 10);
  representativeTo = '';
  representativeEndDate = new Date().toISOString().slice(0, 10);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(191)]],
    description: [''],
    parentFunctionId: [''],
  });

  get canCreate(): boolean { return this.auth.hasPermission('functions.create'); }
  get canUpdate(): boolean { return this.auth.hasPermission('functions.update'); }
  get canChangeStatus(): boolean { return this.auth.hasPermission('functions.change_status'); }
  get canAssignRepresentatives(): boolean { return this.auth.hasPermission('functions.assign_representatives'); }
  get isDetail(): boolean { return Boolean(this.route.snapshot.paramMap.get('id')); }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) this.loadDetail(id);
      else {
        this.selected = null;
        this.editing = false;
        this.loadFunctions();
      }
    });
  }

  loadFunctions(): void {
    if (this.loading) return;
    this.loading = true;
    this.errorMessage = '';
    this.functionsService.list({
      search: this.search,
      status: this.statusFilter,
      hierarchy: this.hierarchyFilter,
    }).pipe(finalize(() => {
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (records) => { this.functions = records; this.cdr.markForCheck(); },
      error: (error) => { this.errorMessage = this.message(error, 'Unable to load functions.'); },
    });
  }

  loadDetail(id: string): void {
    this.functionsService.list().subscribe({
      next: (records) => { this.functions = records; this.cdr.markForCheck(); },
    });
    this.loading = true;
    this.errorMessage = '';
    this.functionsService.get(id).pipe(finalize(() => {
      this.loading = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (record) => {
        this.selected = record;
        this.form.patchValue({
          name: record.name,
          description: record.description ?? '',
          parentFunctionId: record.parentFunctionId ?? '',
        });
        this.cdr.markForCheck();
        this.loadRepresentatives(id);
        if (this.canAssignRepresentatives) this.loadRepresentativeUsers();
      },
      error: (error) => { this.errorMessage = this.message(error, 'Unable to load this function.'); },
    });
  }

  loadRepresentatives(id = this.selected?.id): void {
    if (!id) return;
    this.representativesLoading = true;
    const request = this.showRepresentativeHistory
      ? this.functionsService.representativeHistory(id)
      : this.functionsService.representatives(id);
    request.pipe(finalize(() => { this.representativesLoading = false; this.cdr.markForCheck(); }))
      .subscribe({ next: (rows) => { this.representatives = rows; this.cdr.markForCheck(); },
        error: (error) => { this.errorMessage = this.message(error, 'Unable to load representatives.'); } });
  }

  toggleRepresentativeHistory(): void {
    this.showRepresentativeHistory = !this.showRepresentativeHistory;
    this.loadRepresentatives();
  }

  saveRepresentative(): void {
    if (!this.selected || !this.canAssignRepresentatives || this.representativesSaving) return;
    if (!this.representativeUserId || !this.representativeFrom) {
      this.errorMessage = 'Choose an active user and an effective date.';
      return;
    }
    const currentPrimary = this.representatives.find((row) =>
      row.assignmentType === 'PRIMARY' && row.state === 'CURRENT');
    if (this.representativeType === 'PRIMARY' && currentPrimary &&
        !window.confirm('Change the current primary?')) return;
    this.representativesSaving = true;
    this.errorMessage = '';
    const request = this.representativeType === 'PRIMARY' && this.representatives.length > 0
      ? this.functionsService.changePrimary(this.selected.id, { userId: this.representativeUserId, effectiveFrom: this.representativeFrom })
      : this.functionsService.assignRepresentative(this.selected.id, {
          userId: this.representativeUserId, assignmentType: this.representativeType,
          effectiveFrom: this.representativeFrom, ...(this.representativeTo ? { effectiveTo: this.representativeTo } : {}),
        });
    request.pipe(finalize(() => { this.representativesSaving = false; this.cdr.markForCheck(); }))
      .subscribe({ next: () => { this.successMessage = 'Representative assignment saved.'; this.loadRepresentatives(); },
        error: (error) => { this.errorMessage = this.message(error, 'Unable to save the representative assignment.'); } });
  }

  endAssignment(row: FunctionRepresentativeAssignment): void {
    if (!this.selected || !this.canAssignRepresentatives) return;
    if (!this.representativeEndDate) { this.errorMessage = 'Enter an effective end date.'; return; }
    if (row.assignmentType === 'PRIMARY' && row.state === 'CURRENT' &&
        !window.confirm('End the current primary? This will not end backups.')) return;
    this.runRepresentativeMutation(() => this.functionsService.endRepresentative(this.selected!.id, row.id, this.representativeEndDate), 'Representative assignment ended.');
  }

  replaceAssignment(row: FunctionRepresentativeAssignment): void {
    if (!this.selected || !this.canAssignRepresentatives || !this.representativeUserId || !this.representativeFrom) return;
    if (row.assignmentType === 'PRIMARY') {
      if (row.state === 'CURRENT' && !window.confirm('Replace the current primary?')) return;
      this.runRepresentativeMutation(() => this.functionsService.changePrimary(this.selected!.id, {
        userId: this.representativeUserId, effectiveFrom: this.representativeFrom,
      }), 'Primary representative changed.');
    } else {
      this.runRepresentativeMutation(() => this.functionsService.replaceRepresentative(this.selected!.id, row.id, {
        userId: this.representativeUserId, effectiveFrom: this.representativeFrom,
        ...(this.representativeTo ? { effectiveTo: this.representativeTo } : {}),
      }), 'Representative assignment replaced.');
    }
  }

  cancelAssignment(row: FunctionRepresentativeAssignment): void {
    if (!this.selected || !this.canAssignRepresentatives) return;
    this.runRepresentativeMutation(() => this.functionsService.cancelRepresentative(this.selected!.id, row.id), 'Scheduled assignment cancelled.');
  }

  private runRepresentativeMutation(request: () => ReturnType<FunctionsService['cancelRepresentative']>, success: string): void {
    if (!this.selected) return;
    this.representativesSaving = true;
    this.errorMessage = '';
    request().pipe(finalize(() => { this.representativesSaving = false; this.cdr.markForCheck(); }))
      .subscribe({ next: () => { this.successMessage = success; this.loadRepresentatives(); },
        error: (error) => { this.errorMessage = this.message(error, 'Unable to update the representative assignment.'); } });
  }

  private loadRepresentativeUsers(): void {
    this.organizationService.getUsers().subscribe({
      next: (users) => { this.representativeUsers = users; this.cdr.markForCheck(); },
      error: () => { this.errorMessage = 'Unable to load organization users for assignment.'; },
    });
  }

  startCreate(): void {
    this.selected = null;
    this.creating = true;
    this.editing = false;
    this.form.reset({ name: '', description: '', parentFunctionId: '' });
    this.loadParentChoices();
  }

  startEdit(): void {
    if (!this.selected || !this.canUpdate) return;
    this.editing = true;
    this.loadParentChoices();
    this.form.patchValue({
      name: this.selected.name,
      description: this.selected.description ?? '',
      parentFunctionId: this.selected.parentFunctionId ?? '',
    });
  }

  cancelForm(): void {
    this.editing = false;
    this.creating = false;
    if (this.selected) this.loadDetail(this.selected.id);
    else this.form.reset({ name: '', description: '', parentFunctionId: '' });
  }

  save(): void {
    if (this.saving) return;
    this.errorMessage = '';
    this.successMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Enter a function name before saving.';
      return;
    }
    const value = this.form.getRawValue();
    const common = {
      name: value.name.trim(),
      description: value.description.trim() || undefined,
    };
    if (!common.name) {
      this.errorMessage = 'Function name is required.';
      return;
    }
    this.saving = true;
    const request = this.creating
      ? this.functionsService.create({
          ...common,
          parentFunctionId: value.parentFunctionId || undefined,
        })
      : this.functionsService.update(this.selected!.id, {
          ...common,
          parentFunctionId: value.parentFunctionId || null,
        });
    request.pipe(finalize(() => {
      this.saving = false;
      this.cdr.markForCheck();
    })).subscribe({
      next: (record) => {
        const created = this.creating;
        this.creating = false;
        this.editing = false;
        this.successMessage = created ? 'Function created.' : 'Function updated.';
        if (created) this.loadFunctions();
        else this.loadDetail(record.id);
      },
      error: (error) => { this.errorMessage = this.message(error, 'Unable to save the function.'); },
    });
  }

  requestStatusChange(): void {
    if (!this.selected || !this.canChangeStatus || this.changingStatus) return;
    this.statusConfirmation = true;
  }

  cancelStatusChange(): void { this.statusConfirmation = false; }

  changeStatus(): void {
    if (!this.selected || !this.canChangeStatus || this.changingStatus) return;
    const status: FunctionStatus = this.selected.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.errorMessage = '';
    this.changingStatus = true;
    this.statusConfirmation = false;
    this.functionsService.updateStatus(this.selected.id, status).pipe(
      finalize(() => {
        this.changingStatus = false;
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: () => {
        const id = this.selected!.id;
        this.successMessage = `Function ${status.toLowerCase()}.`;
        this.loadDetail(id);
      },
      error: (error) => { this.errorMessage = this.message(error, 'Unable to change function status.'); },
    });
  }

  open(record: { id: string }): void { this.router.navigate(['/functions', record.id]); }
  private loadParentChoices(): void {
    if (this.parentChoicesLoaded) return;
    this.parentChoicesLoaded = true;
    this.functionsService.list().subscribe({
      next: (records) => { this.parentChoices = records; this.cdr.markForCheck(); },
      error: () => { this.parentChoicesLoaded = false; },
    });
  }
  private message(error: any, fallback: string): string {
    return error?.status === 403
      ? 'You do not have permission to perform this action.'
      : error?.error?.message || fallback;
  }
}
