import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, provideRouter, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { AccountType, AuthUser } from '../models/auth.model';
import { AuthService } from '../services/auth.service';
import { accountTypeGuard } from './auth.guard';

describe('accountTypeGuard', () => {
  let currentUser: ReturnType<typeof signal<AuthUser | null>>;
  let router: Router;

  beforeEach(() => {
    currentUser = signal<AuthUser | null>(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { user: currentUser },
        },
      ],
    });
    router = TestBed.inject(Router);
  });

  function activate(role: AccountType): boolean | UrlTree {
    const guard = accountTypeGuard(role);
    return TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as boolean | UrlTree;
  }

  it('redirects signed-out visitors to sign in', () => {
    const result = activate('CUSTOMER');
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth?mode=login');
  });

  it('redirects a customer away from business-owner routes', () => {
    currentUser.set({
      id: 'customer-1',
      email: 'customer@example.com',
      firstName: 'Customer',
      lastName: null,
      accountType: 'CUSTOMER',
      fullName: 'Customer',
      companyName: null,
    });

    const result = activate('BUSINESS_OWNER');
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/customer');
  });

  it('allows the matching account role', () => {
    currentUser.set({
      id: 'owner-1',
      email: 'owner@example.com',
      firstName: 'Owner',
      lastName: null,
      accountType: 'BUSINESS_OWNER',
      fullName: 'Owner',
      companyName: 'Example Inc.',
    });

    expect(activate('BUSINESS_OWNER')).toBe(true);
  });
});
