import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BILLING_CONFIG } from '../billing.config';
import { BillingApiService } from './billing-api.service';

describe('BillingApiService', () => {
  let service: BillingApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BillingApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests plans from the centralized billing endpoint', () => {
    service.getPlans().subscribe();
    const request = http.expectOne(`${BILLING_CONFIG.apiUrl}/plans`);
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('requests a plan by its ID from the backend', () => {
    service.getPlan('starter').subscribe();
    const request = http.expectOne(`${BILLING_CONFIG.apiUrl}/plans/starter`);
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 'starter',
      name: 'Starter',
      description: 'Starter subscription',
      features: ['feedback-forms'],
      limits: { projects: 5 },
      monthlyAmountCents: 49900,
      yearlyAmountCents: 499900,
      active: true,
    });
  });

  it('posts checkout plan and billing cycle without a price', () => {
    service
      .createCheckout({ plan: 'pro', billingCycle: 'MONTHLY' })
      .subscribe();
    const request = http.expectOne(`${BILLING_CONFIG.apiUrl}/checkout`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      plan: 'pro',
      billingCycle: 'MONTHLY',
    });
    request.flush({
      url: 'https://accept.paymob.com/unifiedcheckout?clientSecret=test',
      checkoutId: 'checkout-id',
      paymobIntentionId: 'intention-id',
    });
  });

  it('requests the subscription and recurring capability from the backend', () => {
    service.getSubscription().subscribe();
    http.expectOne(`${BILLING_CONFIG.apiUrl}/subscription`).flush({
      subscription: {
        id: 'sub-1',
        plan: 'pro',
        planName: 'PRO',
        status: 'ACTIVE',
        billingCycle: 'MONTHLY',
        billingInterval: 'monthly',
        currentPeriodStart: null,
        currentPeriodEnd: null,
        nextRenewalAt: null,
        cancelAtPeriodEnd: false,
        cancelledAt: null,
      },
      recurringCapability: 'Paymob recurring billing requires merchant activation',
    });

  });

  it('requests payment history with backend pagination parameters', () => {
    service.getPaymentHistory(2, 20).subscribe();
    const request = http.expectOne(
      `${BILLING_CONFIG.apiUrl}/payments?page=2&limit=20`,
    );
    expect(request.request.method).toBe('GET');
    request.flush({ data: [], pagination: { page: 2, limit: 20, total: 0, totalPages: 0 } });
  });
});
