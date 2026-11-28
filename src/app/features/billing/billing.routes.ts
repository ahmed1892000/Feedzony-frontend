import { Routes } from '@angular/router';
import { billingAccessGuard } from './guards/billing-access.guard';

export const BILLING_ROUTES: Routes = [
  {
    path: 'pricing',
    loadComponent: () =>
      import('./pages/pricing/pricing.component').then(
        (module) => module.PricingComponent,
      ),
  },
  {
    path: 'payments',
    canActivate: [billingAccessGuard],
    loadComponent: () =>
      import('./pages/payments/payment-history.component').then(
        (module) => module.PaymentHistoryComponent,
      ),
  },
  {
    path: 'success',
    canActivate: [billingAccessGuard],
    loadComponent: () =>
      import('./pages/subscription-result/subscription-success.component').then(
        (module) => module.SubscriptionSuccessComponent,
      ),
  },
  {
    path: 'cancelled',
    loadComponent: () =>
      import('./pages/subscription-result/subscription-cancelled.component').then(
        (module) => module.SubscriptionCancelledComponent,
      ),
  },
];

export const BILLING_GUARD = billingAccessGuard;
