import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { FeedbackComponent } from './pages/feedback/feedback.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { accountTypeGuard } from './core/guards/auth.guard';
import { BILLING_ROUTES } from './features/billing/billing.routes';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  {
    path: 'feedback',
    redirectTo: '',
    pathMatch: 'full',
  },
  {
    path: 'feedback/verify',
    loadComponent: () =>
      import('./pages/verification/verification.component').then((m) => m.VerificationComponent),
  },
  {
    path: 'feedback/:slug',
    component: FeedbackComponent,
  },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [accountTypeGuard('BUSINESS_OWNER')],
  },
  {
    path: 'billing',
    children: BILLING_ROUTES,
  },
  {
    path: 'customer',
    loadComponent: () =>
      import('./pages/customer/customer.component').then((m) => m.CustomerComponent),
    canActivate: [accountTypeGuard('CUSTOMER')],
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./pages/projects/projects.component').then((m) => m.ProjectsComponent),
    canActivate: [accountTypeGuard('BUSINESS_OWNER')],
  },
  {
    path: 'projects/create',
    loadComponent: () =>
      import('./pages/projects/project-create.component').then((m) => m.ProjectCreateComponent),
    canActivate: [accountTypeGuard('BUSINESS_OWNER')],
  },
  {
    path: 'projects/:id',
    loadComponent: () =>
      import('./pages/projects/project-detail.component').then((m) => m.ProjectDetailComponent),
    canActivate: [accountTypeGuard('BUSINESS_OWNER')],
  },
  {
    path: 'auth',
    title: 'Account | Feedzony',
    loadComponent: () =>
      import('./pages/auth/auth.component').then((module) => module.AuthComponent),
  },
  { path: '**', redirectTo: '' },
];
