import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class SidebarComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  collapsed = false;

  get navigationGroups() {
    return [
      {
        title: 'WORKSPACE',
        items: [
          { label: 'Dashboard', icon: '⌂', route: '/dashboard', enabled: true },
        ],
      },
      {
        title: 'AUDIT MANAGEMENT',
        items: [
          { label: 'Audit Programmes', icon: '▤', route: '/programmes', enabled: true },
          { label: 'Audits', icon: '▣', route: null, enabled: false },
          { label: 'Checklists', icon: '☷', route: null, enabled: false },
          { label: 'Evidence', icon: '▧', route: null, enabled: false },
          { label: 'Findings & Reviews', icon: '⚑', route: null, enabled: false },
          { label: 'Reports', icon: '▥', route: null, enabled: false },
          { label: 'Corrective Actions (CAPA)', icon: '✓', route: null, enabled: false },
        ],
      },
      {
        title: 'ADMINISTRATION',
        items: [
          {
            label: 'Organization Management',
            icon: '⌂',
            route: '/administration/organization',
            enabled: true,
          },
          ...(this.authService.hasPermission('functions.view')
            ? [{ label: 'Function Catalogue', icon: '▦', route: '/functions', enabled: true }]
            : []),
        ],
      },
    ];
  }

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  isActive(route: string | null): boolean {
    return route ? this.router.isActive(route, {
      paths: 'subset',
      queryParams: 'ignored',
      fragment: 'ignored',
      matrixParams: 'ignored',
    }) : false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
