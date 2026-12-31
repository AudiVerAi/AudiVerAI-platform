import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Organization {
  id: string;
  referenceCode: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationUser {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  userRoles: {
    role: {
      id: string;
      name: string;
    };
  }[];
}

export type InvitationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REVOKED'
  | 'EXPIRED';

export interface OrganizationInvitation {
  id: string;
  email: string;
  expiresAt: string;
  acceptedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  status: InvitationStatus;
  role: {
    name: string;
  };
  invitedBy: {
    id: string;
    name: string;
  };
}

export interface CreateInvitationRequest {
  email: string;
  roleName: 'Auditor' | 'Reviewer';
}

export interface CreateInvitationResponse {
  message: string;
  invitation: {
    id: string;
    email: string;
    expiresAt: string;
    createdAt: string;
    role: {
      name: string;
    };
  };
  token?: string;
}

export interface ApiMessageResponse {
  message: string;
}

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api';

  getOrganization(): Observable<Organization> {
    return this.http.get<Organization>(
      `${this.apiUrl}/organizations/me`,
    );
  }

  getUsers(): Observable<OrganizationUser[]> {
    return this.http.get<OrganizationUser[]>(
      `${this.apiUrl}/organizations/users`,
    );
  }

  getInvitations(): Observable<OrganizationInvitation[]> {
    return this.http.get<OrganizationInvitation[]>(
      `${this.apiUrl}/organizations/invitations`,
    );
  }

  createInvitation(
    data: CreateInvitationRequest,
  ): Observable<CreateInvitationResponse> {
    return this.http.post<CreateInvitationResponse>(
      `${this.apiUrl}/organizations/invitations`,
      data,
    );
  }

  revokeInvitation(id: string): Observable<ApiMessageResponse> {
    return this.http.post<ApiMessageResponse>(
      `${this.apiUrl}/organizations/invitations/${encodeURIComponent(id)}/revoke`,
      {},
    );
  }
}
