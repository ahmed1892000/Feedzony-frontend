import { inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';
import { BillingPlan } from '../models/billing-plan.model';
import { Payment } from '../models/payment.model';
import { Subscription } from '../models/subscription.model';
import { ApiService } from '../../../core/services/api.service';
import { BillingApiService } from './billing-api.service';

@Injectable({ providedIn: 'root' })
export class BillingStateService {
  private readonly billingApi = inject(BillingApiService);
  private readonly api = inject(ApiService);

  readonly plans = signal<BillingPlan[]>([]);
  readonly subscription = signal<Subscription | null>(null);
  readonly recurringCapability = signal('');
  readonly payments = signal<Payment[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  loadPlans(): Observable<BillingPlan[]> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    return this.billingApi.getPlans().pipe(
      tap((plans) => this.plans.set(plans)),
      catchError((error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error, 'Could not load billing plans.'));
        return throwError(() => error);
      }),
      finalize(() => this.isLoading.set(false)),
    );
  }

  loadSubscription(): Observable<{ subscription: Subscription | null; recurringCapability?: string }> {
    this.isLoading.set(true);
    this.errorMessage.set('');
    return this.billingApi.getSubscription().pipe(
      tap((response) => {
        this.subscription.set(response.subscription);
        this.recurringCapability.set(response.recurringCapability ?? '');
      }),
      catchError((error: unknown) => {
        this.errorMessage.set(
          this.api.getErrorMessage(error, 'Could not load your subscription.'),
        );
        return throwError(() => error);
      }),
      finalize(() => this.isLoading.set(false)),
    );
  }

  refreshSubscription(): Observable<{ subscription: Subscription | null }> {
    return this.loadSubscription();
  }

  setSubscription(subscription: Subscription | null): void {
    this.subscription.set(subscription);
  }

  clearError(): void {
    this.errorMessage.set('');
  }
}
