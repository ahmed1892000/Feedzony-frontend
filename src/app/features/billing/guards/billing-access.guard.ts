import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

export const billingAccessGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/auth'], {
        queryParams: {
          mode: 'login',
          returnUrl: state.url.startsWith('/billing/success')
            ? '/billing/success'
            : '/billing/pricing',
        },
      });
};
