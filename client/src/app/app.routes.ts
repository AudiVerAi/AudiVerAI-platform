import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { functionsPermissionGuard } from './core/guards/functions-permission.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'workspace',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/workspace/workspace').then((m) => m.Workspace),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'administration/organization',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/organization/pages/organization').then(
        (m) => m.OrganizationPage,
      ),
  },
  {
    path: 'functions/:id',
    canActivate: [functionsPermissionGuard],
    loadComponent: () =>
      import('./features/functions/functions-page').then(
        (m) => m.FunctionsPage,
      ),
  },
  {
    path: 'functions',
    canActivate: [functionsPermissionGuard],
    loadComponent: () =>
      import('./features/functions/functions-page').then(
        (m) => m.FunctionsPage,
      ),
  },
  {
    path: 'programmes/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/programmes/pages/create-programme').then(
        (m) => m.CreateProgrammePage,
      ),
  },
  {
    path: 'programmes/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/programmes/pages/programme-details').then(
        (m) => m.ProgrammeDetailsPage,
      ),
  },
  {
    path: 'programmes',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/programmes/pages/programmes').then(
        (m) => m.ProgrammesPage,
      ),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
