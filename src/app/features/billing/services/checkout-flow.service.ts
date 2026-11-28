import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { EMPTY, catchError, finalize, map, Observable, tap, throwError } from 'rxjs';
import { CheckoutRequest } from '../models/billing-response.model';
import { BillingCycle, BillingPlan } from '../models/billing-plan.model';
import { BillingApiService } from './billing-api.service';
import { isTrustedPaymobUrl } from '../utils/billing-format.util';
import { BILLING_CONFIG } from '../billing.config';

export type CheckoutStatus = 'idle' | 'loading' | 'redirecting' | 'failed';

@Injectable({ providedIn: 'root' })
export class CheckoutFlowService {
  private readonly billingApi = inject(BillingApiService);

  readonly status = signal<CheckoutStatus>('idle');
  readonly errorMessage = signal('');

  beginCheckout(plan: BillingPlan, cycle: BillingCycle): Observable<string> {
    if (this.status() === 'loading' || this.status() === 'redirecting') {
      return EMPTY;
    }

    if (!plan.available || plan.billingCycle !== cycle || plan.price === null) {
      this.status.set('failed');
      this.errorMessage.set('This plan is not available for checkout.');
      return throwError(() => new Error(this.errorMessage()));
    }

    this.status.set('loading');
    this.errorMessage.set('');
    const request: CheckoutRequest = {
      plan: plan.id,
      billingCycle: cycle,
    };

    return this.billingApi.createCheckout(request).pipe(
      map((response) => {
        if (!isTrustedPaymobUrl(response.url, BILLING_CONFIG.trustedCheckoutHosts)) {
          throw new Error('Checkout returned an invalid destination.');
        }
        return response.url;
      }),
      tap(() => this.status.set('redirecting')),
      catchError((error: unknown) => {
        this.status.set('failed');
        this.errorMessage.set(this.getSafeErrorMessage(error));
        return throwError(() => error);
      }),
      finalize(() => {
        if (this.status() === 'loading') {
          this.status.set('idle');
        }
      }),
    );
  }

  reset(): void {
    this.status.set('idle');
    this.errorMessage.set('');
  }

  private getSafeErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'We could not verify the checkout destination. Please try again.';
    }

    if (error.status === 0) {
      return 'Unable to reach billing right now. Check your connection and try again.';
    }
    if (error.status === 401) {
      return 'Please sign in again before starting checkout.';
    }
    if (error.status === 409) {
      return 'An existing subscription was found. Refresh your billing details.';
    }
    if (error.status >= 500) {
      return 'Billing is temporarily unavailable. Please try again shortly.';
    }
    return 'We could not start checkout for this plan. Please try another available plan.';
  }
}
