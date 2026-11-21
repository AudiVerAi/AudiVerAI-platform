import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');

  protected readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(191)]],
    password: ['', [Validators.required, Validators.maxLength(72)]],
  });

  protected submit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.authService.getProfile().subscribe({
          next: () => {
            this.loading.set(false);
            this.router.navigate(['/workspace']);
          },
          error: () => {
            this.loading.set(false);
            this.authService.clearTokens();
            this.errorMessage.set(
              'Your sign-in was accepted, but your user profile could not be loaded. Please try again.',
            );
          },
        });
      },
      error: (error: { error?: { message?: string | string[] } }) => {
        this.loading.set(false);
        const message = error.error?.message;
        this.errorMessage.set(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to sign in. Please check your connection and try again.',
        );
      },
    });
  }
}
