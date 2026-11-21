import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, UserProfile } from '../../core/services/auth.service';

@Component({
  selector: 'app-workspace',
  standalone: true,
  templateUrl: './workspace.html',
  styleUrl: './workspace.scss',
})
export class Workspace {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly profile = signal<UserProfile | null>(
    this.authService.getCachedProfile(),
  );
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');

  constructor() {
    if (!this.profile()) {
      this.loading.set(true);
      this.authService.getProfile().subscribe({
        next: (profile) => {
          this.profile.set(profile);
          this.loading.set(false);
        },
        error: () => {
          this.authService.clearTokens();
          this.router.navigate(['/login']);
        },
      });
    }
  }

  protected continueToDashboard(): void {
    if (!this.profile()) return;
    this.router.navigate(['/dashboard']);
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
