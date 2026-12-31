import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const functionsPermissionGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) return router.createUrlTree(['/login']);

  const profile = auth.getCachedProfile();
  if (profile) {
    return auth.hasPermission('functions.view')
      ? true
      : router.createUrlTree(['/dashboard']);
  }

  return auth.getProfile().pipe(
    map(() => auth.hasPermission('functions.view')
      ? true
      : router.createUrlTree(['/dashboard'])),
    catchError(() => of(router.createUrlTree(['/login']))),
  );
};
