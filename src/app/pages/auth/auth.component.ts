import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AccountType } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';

type AuthMode = 'login' | 'register' | 'reset';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css',
})
export class AuthComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly mode = signal<AuthMode>('login');
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly canRetryRegistration = signal(false);
  readonly successMessage = signal('');
  readonly accountType = signal<AccountType>('CUSTOMER');
  readonly loginAccountType = signal<AccountType>('CUSTOMER');
  readonly showLoginPassword = signal(false);
  readonly showRegisterPassword = signal(false);
  readonly user = this.authService.user;

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
  });

  readonly registerForm = this.formBuilder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(128),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,128}$/),
      ],
    ],
    termsAccepted: [false, Validators.requiredTrue],
  });

  readonly resetForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const requestedMode = params.get('mode');
      if (requestedMode === 'login' || requestedMode === 'register' || requestedMode === 'reset') {
        this.mode.set(requestedMode);
      }
    });
  }

  selectMode(mode: AuthMode): void {
    this.mode.set(mode);
    this.errorMessage.set('');
    this.canRetryRegistration.set(false);
    this.successMessage.set('');
  }

  selectAccountType(accountType: 'CUSTOMER' | 'BUSINESS_OWNER'): void {
    this.accountType.set(accountType);
    this.setCompanyNameValidation(accountType);
  }

  selectLoginAccountType(accountType: AccountType): void {
    this.loginAccountType.set(accountType);
    this.errorMessage.set('');
  }

  private setCompanyNameValidation(accountType: AccountType): void {
    const companyName = this.registerForm.controls.companyName;
    companyName.setValidators(
      accountType === 'BUSINESS_OWNER'
        ? [Validators.required, Validators.maxLength(200)]
        : [Validators.maxLength(200)],
    );
    companyName.updateValueAndValidity();
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.authService.login({
      ...this.loginForm.getRawValue(),
      accountType: this.loginAccountType(),
    }).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        const accountType = response.user.accountType;
        if (accountType !== this.loginAccountType()) {
          this.errorMessage.set(
            `This account is registered as a ${accountType === 'CUSTOMER' ? 'customer' : 'business owner'}. Select that account type and sign in again.`,
          );
          this.authService.logout().subscribe({
            error: () => this.authService.clearLocalSession(),
          });
          return;
        }
        this.navigateForAccountType(accountType);
      },
      error: (error: unknown) => this.handleError(error, 'Login failed. Please try again.'),
    });
  }

  register(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.canRetryRegistration.set(false);
    const registration = this.registerForm.getRawValue();
    const [firstName, ...lastNameParts] = registration.fullName.trim().split(/\s+/);
    const request = {
      accountType: this.accountType(),
      email: registration.email,
      password: registration.password,
      fullName: registration.fullName.trim(),
      ...(this.accountType() === 'BUSINESS_OWNER'
        ? { companyName: registration.companyName.trim() }
        : {}),
      termsAccepted: true as const,
      firstName,
      lastName: lastNameParts.join(' ') || undefined,
    };
    this.authService.register(request).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.navigateForAccountType(response.user.accountType);
      },
      error: (error: unknown) => {
        this.handleError(error, 'Registration failed. Please try again.');
        if (error instanceof HttpErrorResponse && error.status === 503) {
          this.errorMessage.set(
            'Registration is temporarily unavailable. Please try again in a moment.',
          );
          this.canRetryRegistration.set(true);
        }
      },
    });
  }

  retryRegistration(): void {
    if (this.canRetryRegistration()) this.register();
  }

  resetPassword(): void {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    window.setTimeout(() => {
      this.isLoading.set(false);
      this.successMessage.set('If this email is registered, recovery instructions have been sent.');
    }, 500);
  }

  logout(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.authService.logout().subscribe({
      next: () => this.isLoading.set(false),
      error: (error: unknown) => this.handleError(error, 'Logout failed. Please try again.'),
    });
  }

  private handleError(error: unknown, fallback: string): void {
    this.isLoading.set(false);
    if (!(error instanceof HttpErrorResponse)) {
      this.errorMessage.set(fallback);
      return;
    }

    if (error.status === 0) {
      this.errorMessage.set('Unable to reach the authentication server. Check that it is running.');
    } else if (error.status === 401) {
      this.errorMessage.set('Email or password is incorrect.');
    } else if (error.status === 409) {
      this.errorMessage.set('An account with this email already exists.');
    } else {
      const serverMessage = error.error?.message;
      this.errorMessage.set(
        Array.isArray(serverMessage)
          ? serverMessage.join(' ')
          : typeof serverMessage === 'string'
            ? serverMessage
            : fallback,
      );
    }
  }

  private navigateForAccountType(accountType: AccountType): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const plan = this.route.snapshot.queryParamMap.get('plan');
    const billingCycle = this.route.snapshot.queryParamMap.get('billingCycle');
    if (returnUrl === '/billing/success') {
      void this.router.navigate(['/billing/success']);
      return;
    }

    if (returnUrl === '/billing/pricing' && plan) {
      void this.router.navigate(['/billing/pricing'], {
        queryParams: {
          plan,
          billingCycle,
          continueCheckout: '1',
        },
      });
      return;
    }

    void this.router.navigate([accountType === 'CUSTOMER' ? '/customer' : '/dashboard']);
  }
}
