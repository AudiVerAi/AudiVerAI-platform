import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { FunctionsService } from './functions.service';

describe('FunctionsService', () => {
  let service: FunctionsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FunctionsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends search and hierarchy filters to the organization function list', () => {
    service.list({ search: 'finance', status: 'ACTIVE', hierarchy: 'roots' }).subscribe();
    const request = http.expectOne((req) => req.url.endsWith('/api/functions'));
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('search')).toBe('finance');
    expect(request.request.params.get('status')).toBe('ACTIVE');
    expect(request.request.params.get('hierarchy')).toBe('roots');
    request.flush([]);
  });

  it('posts creation without accepting an organization identifier', () => {
    service.create({ name: 'Finance' }).subscribe();
    const request = http.expectOne((req) => req.url.endsWith('/api/functions'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ name: 'Finance' });
    request.flush({ id: 'function-1' });
  });

  it('uses the representative API paths and approved body fields', () => {
    service.assignRepresentative('f-1', { userId: 'u-1', assignmentType: 'PRIMARY', effectiveFrom: '2026-12-15' }).subscribe();
    const create = http.expectOne('http://localhost:3000/api/functions/f-1/representatives');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({ userId: 'u-1', assignmentType: 'PRIMARY', effectiveFrom: '2026-12-15' });
    create.flush({});
    service.changePrimary('f-1', { userId: 'u-2', effectiveFrom: '2026-12-16' }).subscribe();
    const transition = http.expectOne('http://localhost:3000/api/functions/f-1/representatives/primary');
    expect(transition.request.method).toBe('PUT');
    transition.flush({});
  });

  it('mirrors the approved Function permissions for the three existing roles', () => {
    const auth = TestBed.inject(AuthService);
    auth.getProfile().subscribe();
    http.expectOne('http://localhost:3000/api/auth/me').flush({
      id: 'user-1',
      name: 'Admin',
      email: 'admin@example.test',
      organization: { id: 'org-1', name: 'Org', slug: 'org', status: 'ACTIVE' },
      roles: ['Organization Admin'],
    });
    expect(auth.hasPermission('functions.view')).toBe(true);
    expect(auth.hasPermission('functions.change_status')).toBe(true);
    expect(auth.hasPermission('functions.assign_representatives')).toBe(true);

    auth.getProfile().subscribe();
    http.expectOne('http://localhost:3000/api/auth/me').flush({
      id: 'user-2', name: 'Auditor', email: 'auditor@example.test',
      organization: { id: 'org-1', name: 'Org', slug: 'org', status: 'ACTIVE' },
      roles: ['Auditor'],
    });
    expect(auth.hasPermission('functions.view')).toBe(true);
    expect(auth.hasPermission('functions.create')).toBe(false);
    expect(auth.hasPermission('functions.change_status')).toBe(false);
    expect(auth.hasPermission('functions.assign_representatives')).toBe(false);

    auth.getProfile().subscribe();
    http.expectOne('http://localhost:3000/api/auth/me').flush({
      id: 'user-3', name: 'Reviewer', email: 'reviewer@example.test',
      organization: { id: 'org-1', name: 'Org', slug: 'org', status: 'ACTIVE' },
      roles: ['Reviewer'],
    });
    expect(auth.hasPermission('functions.view')).toBe(true);
    expect(auth.hasPermission('functions.update')).toBe(false);
    expect(auth.hasPermission('functions.assign_representatives')).toBe(false);
  });
});
