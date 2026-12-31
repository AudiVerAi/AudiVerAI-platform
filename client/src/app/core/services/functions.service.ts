import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export type FunctionStatus = 'ACTIVE' | 'INACTIVE';
export type FunctionHierarchyFilter = 'all' | 'roots' | 'children';

export interface FunctionRecord {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  parentFunctionId: string | null;
  status: FunctionStatus;
  parent?: Pick<FunctionRecord, 'id' | 'code' | 'name' | 'status'> | null;
  children?: Pick<FunctionRecord, 'id' | 'code' | 'name' | 'status'>[];
  _count?: { children: number };
}

export interface FunctionFilters {
  search?: string;
  status?: FunctionStatus | '';
  hierarchy?: FunctionHierarchyFilter;
  parentId?: string;
}

export interface CreateFunctionRequest {
  name: string;
  description?: string;
  parentFunctionId?: string;
}

export interface UpdateFunctionRequest {
  name?: string;
  description?: string | null;
  parentFunctionId?: string | null;
}

export type FunctionRepresentativeType = 'PRIMARY' | 'BACKUP';
export type FunctionRepresentativeState = 'CURRENT' | 'SCHEDULED' | 'ENDED' | 'CANCELLED';
export interface FunctionRepresentativeAssignment {
  id: string;
  userId: string;
  assignmentType: FunctionRepresentativeType;
  effectiveFrom: string;
  effectiveTo: string | null;
  state: FunctionRepresentativeState;
  endedAt: string | null;
  endedByUserId: string | null;
  cancelledAt: string | null;
  cancelledByUserId: string | null;
  user: { id: string; name: string; status: string };
}
export interface CreateFunctionRepresentativeRequest {
  userId: string;
  assignmentType: FunctionRepresentativeType;
  effectiveFrom: string;
  effectiveTo?: string;
}

@Injectable({ providedIn: 'root' })
export class FunctionsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/functions';

  list(filters: FunctionFilters = {}): Observable<FunctionRecord[]> {
    let params = new HttpParams();
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    if (filters.status) params = params.set('status', filters.status);
    if (filters.hierarchy && filters.hierarchy !== 'all') {
      params = params.set('hierarchy', filters.hierarchy);
    }
    if (filters.parentId) params = params.set('parentId', filters.parentId);
    return this.http.get<FunctionRecord[]>(this.apiUrl, { params });
  }

  get(id: string): Observable<FunctionRecord> {
    return this.http.get<FunctionRecord>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  create(data: CreateFunctionRequest): Observable<FunctionRecord> {
    return this.http.post<FunctionRecord>(this.apiUrl, data);
  }

  update(id: string, data: UpdateFunctionRequest): Observable<FunctionRecord> {
    return this.http.patch<FunctionRecord>(`${this.apiUrl}/${encodeURIComponent(id)}`, data);
  }

  updateStatus(id: string, status: FunctionStatus): Observable<FunctionRecord> {
    return this.http.patch<FunctionRecord>(
      `${this.apiUrl}/${encodeURIComponent(id)}/status`,
      { status },
    );
  }

  representatives(id: string): Observable<FunctionRepresentativeAssignment[]> {
    return this.http.get<FunctionRepresentativeAssignment[]>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives`);
  }

  representativeHistory(id: string): Observable<FunctionRepresentativeAssignment[]> {
    return this.http.get<FunctionRepresentativeAssignment[]>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives/history`);
  }

  assignRepresentative(id: string, data: CreateFunctionRepresentativeRequest): Observable<FunctionRepresentativeAssignment> {
    return this.http.post<FunctionRepresentativeAssignment>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives`, data);
  }

  changePrimary(id: string, data: { userId: string; effectiveFrom: string }): Observable<FunctionRepresentativeAssignment> {
    return this.http.put<FunctionRepresentativeAssignment>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives/primary`, data);
  }

  endRepresentative(id: string, assignmentId: string, effectiveTo: string): Observable<FunctionRepresentativeAssignment> {
    return this.http.patch<FunctionRepresentativeAssignment>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives/${encodeURIComponent(assignmentId)}/end`, { effectiveTo });
  }

  replaceRepresentative(id: string, assignmentId: string, data: { userId: string; effectiveFrom: string; effectiveTo?: string }): Observable<FunctionRepresentativeAssignment> {
    return this.http.post<FunctionRepresentativeAssignment>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives/${encodeURIComponent(assignmentId)}/replace`, data);
  }

  cancelRepresentative(id: string, assignmentId: string): Observable<FunctionRepresentativeAssignment> {
    return this.http.post<FunctionRepresentativeAssignment>(`${this.apiUrl}/${encodeURIComponent(id)}/representatives/${encodeURIComponent(assignmentId)}/cancel`, {});
  }
}
