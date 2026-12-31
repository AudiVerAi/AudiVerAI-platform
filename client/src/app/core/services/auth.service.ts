import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id: string;
  organizationId?: string;
  name: string;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
}

export interface AuthResponse extends AuthTokens {
  message: string;
  user: AuthUser;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
  roles: string[];
}

export type FunctionPermission =
  | 'functions.view'
  | 'functions.create'
  | 'functions.update'
  | 'functions.change_status'
  | 'functions.assign_representatives';

export interface RegisterRequest {
  organizationName: string;
  organizationSlug: string;
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private profile: UserProfile | null = null;

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((response) => this.saveTokens(response)),
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap((response) => this.saveTokens(response)),
    );
  }

  refresh(): Observable<AuthTokens> {
    if (!this.refreshToken) {
      throw new Error('No refresh token is available. Please sign in again.');
    }

    return this.http
      .post<AuthTokens>(`${this.apiUrl}/refresh`, {
        refreshToken: this.refreshToken,
      })
      .pipe(tap((response) => this.saveTokens(response)));
  }

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/me`).pipe(
      tap((profile) => this.profile = profile),
    );
  }

  getCachedProfile(): UserProfile | null {
    return this.profile;
  }

  hasPermission(permission: FunctionPermission): boolean {
    const roles = this.profile?.roles ?? [];
    if (roles.includes('Organization Admin')) return true;
    return permission === 'functions.view' &&
      (roles.includes('Auditor') || roles.includes('Reviewer'));
  }

  logout(): Observable<{ message: string }> {
    if (!this.refreshToken) {
      this.clearTokens();
      return new Observable((subscriber) => {
        subscriber.next({ message: 'Local session cleared' });
        subscriber.complete();
      });
    }

    return this.http
      .post<{ message: string }>(`${this.apiUrl}/logout`, {
        refreshToken: this.refreshToken,
      })
      .pipe(tap(() => this.clearTokens()));
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  isAuthenticated(): boolean {
    return this.accessToken !== null;
  }

  clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.profile = null;
  }

  private saveTokens(tokens: AuthTokens): void {
    this.accessToken = tokens.accessToken;
    this.refreshToken = tokens.refreshToken;
  }
}
