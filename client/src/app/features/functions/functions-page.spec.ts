import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../../core/services/auth.service';
import { OrganizationService } from '../../core/services/organization.service';
import { FunctionsService } from '../../core/services/functions.service';
import { FunctionsPage } from './functions-page';

describe('FunctionsPage representative permissions', () => {
  it('shows assignment controls to Organization Admin and keeps Auditor read-only', async () => {
    const functions = {
      list: vi.fn().mockReturnValue(of([])),
      get: vi.fn().mockReturnValue(of({ id: 'f-1', code: 'FUN-1', name: 'Finance', description: null, parentFunctionId: null, status: 'ACTIVE', children: [] })),
      representatives: vi.fn().mockReturnValue(of([])),
      representativeHistory: vi.fn().mockReturnValue(of([])),
    };
    const organization = { getUsers: vi.fn().mockReturnValue(of([{ id: 'u-1', name: 'Active user', status: 'ACTIVE' }])) };
    let admin = true;
    const configure = () => TestBed.configureTestingModule({
      imports: [FunctionsPage],
      providers: [
        { provide: FunctionsService, useValue: functions },
        { provide: OrganizationService, useValue: organization },
        { provide: AuthService, useValue: { hasPermission: (permission: string) => admin || permission === 'functions.view' } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'f-1' } }, paramMap: of({ get: () => 'f-1' }) } },
      ],
    });
    configure();
    const adminFixture = TestBed.createComponent(FunctionsPage);
    adminFixture.detectChanges();
    await adminFixture.whenStable();
    adminFixture.detectChanges();
    expect(adminFixture.nativeElement.textContent).toContain('Assign first representative');
    expect(adminFixture.nativeElement.querySelector('select[name="representativeUserId"]')).not.toBeNull();
    adminFixture.destroy();
    TestBed.resetTestingModule();

    admin = false;
    configure();
    const auditorFixture = TestBed.createComponent(FunctionsPage);
    auditorFixture.detectChanges();
    await auditorFixture.whenStable();
    auditorFixture.detectChanges();
    expect(auditorFixture.nativeElement.textContent).toContain('Representatives');
    expect(auditorFixture.nativeElement.querySelector('select[name="representativeUserId"]')).toBeNull();
    expect(organization.getUsers).toHaveBeenCalledTimes(1);
    auditorFixture.destroy();
  });

  it('asks for confirmation before changing a currently effective primary', async () => {
    const primary = {
      id: 'assignment-1', userId: 'u-old', assignmentType: 'PRIMARY' as const,
      effectiveFrom: '2026-12-01', effectiveTo: null, state: 'CURRENT' as const,
      endedAt: null, endedByUserId: null, cancelledAt: null, cancelledByUserId: null,
      user: { id: 'u-old', name: 'Current primary', status: 'ACTIVE' },
    };
    const functions = {
      list: vi.fn().mockReturnValue(of([])),
      get: vi.fn().mockReturnValue(of({ id: 'f-1', code: 'FUN-1', name: 'Finance', description: null, parentFunctionId: null, status: 'ACTIVE', children: [] })),
      representatives: vi.fn().mockReturnValue(of([primary])),
      representativeHistory: vi.fn().mockReturnValue(of([primary])),
      changePrimary: vi.fn().mockReturnValue(of(primary)),
    };
    const organization = { getUsers: vi.fn().mockReturnValue(of([{ id: 'u-new', name: 'New primary', status: 'ACTIVE' }])) };
    const confirm = vi.spyOn(window, 'confirm')
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    TestBed.configureTestingModule({
      imports: [FunctionsPage],
      providers: [
        { provide: FunctionsService, useValue: functions },
        { provide: OrganizationService, useValue: organization },
        { provide: AuthService, useValue: { hasPermission: () => true } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'f-1' } }, paramMap: of({ get: () => 'f-1' }) } },
      ],
    });
    const fixture = TestBed.createComponent(FunctionsPage);
    fixture.detectChanges();
    await fixture.whenStable();
    const page = fixture.componentInstance;
    page.representativeUserId = 'u-new';
    page.representativeType = 'PRIMARY';
    page.representativeFrom = '2026-12-16';

    page.saveRepresentative();
    expect(confirm).toHaveBeenCalledOnce();
    expect(functions.changePrimary).not.toHaveBeenCalled();

    page.saveRepresentative();
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(functions.changePrimary).toHaveBeenCalledOnce();
    confirm.mockRestore();
    fixture.destroy();
  });
});
