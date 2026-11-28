import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CheckoutRequest,
  CheckoutResponse,
  SubscriptionResponse,
} from '../models/billing-response.model';
import { BillingPlan, BillingPlanDetails } from '../models/billing-plan.model';
import { PaymentHistoryResponse } from '../models/payment.model';
import { BILLING_CONFIG } from '../billing.config';

@Injectable({ providedIn: 'root' })
export class BillingApiService {
  private readonly http = inject(HttpClient);

  getPlans(): Observable<BillingPlan[]> {
    return this.http.get<BillingPlan[]>(`${BILLING_CONFIG.apiUrl}/plans`);
  }

  getPlan(id: string): Observable<BillingPlanDetails> {
    return this.http.get<BillingPlanDetails>(
      `${BILLING_CONFIG.apiUrl}/plans/${encodeURIComponent(id)}`,
    );
  }

  createCheckout(request: CheckoutRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(
      `${BILLING_CONFIG.apiUrl}/checkout`,
      request,
    );
  }

  getSubscription(): Observable<SubscriptionResponse> {
    return this.http.get<SubscriptionResponse>(
      `${BILLING_CONFIG.apiUrl}/subscription`,
    );
  }

  getPaymentHistory(page = 1, limit = 20): Observable<PaymentHistoryResponse> {
    return this.http.get<PaymentHistoryResponse>(
      `${BILLING_CONFIG.apiUrl}/payments`,
      { params: new HttpParams().set('page', page).set('limit', limit) },
    );
  }
}
