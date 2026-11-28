import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AccountType } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/auth'], { queryParams: { mode: 'login' } });
};

export function accountTypeGuard(expected: AccountType): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();

    if (!user) {
      return router.createUrlTree(['/auth'], { queryParams: { mode: 'login' } });
    }

    return user.accountType === expected
      ? true
      : router.createUrlTree([user.accountType === 'CUSTOMER' ? '/customer' : '/dashboard']);
  };
}
