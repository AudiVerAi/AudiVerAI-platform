import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type ProgrammeStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface ProgrammeCoverage {
  id?: string;
  process?: string | null;
  function?: string | null;
  site?: string | null;
  riskContext?: string | null;
  coverageRationale?: string | null;
}

export interface AuditProgramme {
  id: string;
  referenceCode: string;
  organizationId: string;
  name: string;
  description: string | null;
  objectives: string | null;
  periodStart: string;
  periodEnd: string;
  managerUserId: string | null;
  status: ProgrammeStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  coverage?: ProgrammeCoverage[];
  _count: {
    audits: number;
  };
}

export interface CreateProgrammeRequest {
  name: string;
  description?: string;
  objectives?: string;
  periodStart: string;
  periodEnd: string;
  managerUserId?: string;
  coverage?: ProgrammeCoverage[];
}

export type UpdateProgrammeRequest = Partial<CreateProgrammeRequest>;

@Injectable({ providedIn: 'root' })
export class ProgrammeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/programmes';

  getProgrammes(): Observable<AuditProgramme[]> {
    return this.http.get<AuditProgramme[]>(this.apiUrl);
  }

  getProgramme(id: string): Observable<AuditProgramme> {
    return this.http.get<AuditProgramme>(
      `${this.apiUrl}/${encodeURIComponent(id)}`,
    );
  }

  createProgramme(
    data: CreateProgrammeRequest,
  ): Observable<AuditProgramme> {
    return this.http.post<AuditProgramme>(this.apiUrl, data);
  }

  updateProgramme(
    id: string,
    data: UpdateProgrammeRequest,
  ): Observable<AuditProgramme> {
    return this.http.patch<AuditProgramme>(
      `${this.apiUrl}/${encodeURIComponent(id)}`,
      data,
    );
  }
}
