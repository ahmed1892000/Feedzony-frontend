import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BILLING_CONFIG } from '../billing.config';
import { BillingPlan } from '../models/billing-plan.model';
import { CheckoutFlowService } from './checkout-flow.service';

describe('CheckoutFlowService', () => {
  let service: CheckoutFlowService;
  let http: HttpTestingController;

  const plan: BillingPlan = {
    id: 'pro',
    name: 'Pro',
    description: '',
    billingInterval: 'month',
    billingCycle: 'MONTHLY',
    price: 2500,
    currency: 'USD',
    features: [],
    available: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CheckoutFlowService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends the backend checkout contract and accepts a trusted URL', () => {
    let checkoutUrl = '';
    service.beginCheckout(plan, 'MONTHLY').subscribe((url) => {
      checkoutUrl = url;
    });
    const request = http.expectOne(`${BILLING_CONFIG.apiUrl}/checkout`);
    expect(request.request.body).toEqual({ plan: 'pro', billingCycle: 'MONTHLY' });
    request.flush({
      url: 'https://accept.paymob.com/unifiedcheckout?clientSecret=test',
      checkoutId: 'checkout-1',
      paymobIntentionId: 'intention-1',
    });

    expect(checkoutUrl).toContain('accept.paymob.com');
    expect(service.status()).toBe('redirecting');
  });

  it('rejects an untrusted URL and exposes a safe retry message', () => {
    service.beginCheckout(plan, 'MONTHLY').subscribe({ error: () => undefined });
    http.expectOne(`${BILLING_CONFIG.apiUrl}/checkout`).flush({
      url: 'https://attacker.example/checkout',
      checkoutId: 'checkout-2',
    });

    expect(service.status()).toBe('failed');
    expect(service.errorMessage()).toContain('verify the checkout destination');
  });

  it('prevents duplicate checkout requests while one is pending', () => {
    service.beginCheckout(plan, 'MONTHLY').subscribe();
    service.beginCheckout(plan, 'MONTHLY').subscribe();
    const requests = http.match(`${BILLING_CONFIG.apiUrl}/checkout`);
    expect(requests).toHaveLength(1);
    requests[0].flush({
      url: 'https://accept.paymob.com/unifiedcheckout?clientSecret=test',
      checkoutId: 'checkout-3',
      paymobIntentionId: 'intention-3',
    });
  });

  it('does not request checkout for unavailable plans', () => {
    service.beginCheckout({ ...plan, available: false }, 'MONTHLY').subscribe({
      error: () => undefined,
    });
    http.expectNone(`${BILLING_CONFIG.apiUrl}/checkout`);
    expect(service.status()).toBe('failed');
  });

  it('maps server failures to a safe message', () => {
    service.beginCheckout(plan, 'MONTHLY').subscribe({ error: () => undefined });
    http.expectOne(`${BILLING_CONFIG.apiUrl}/checkout`).flush(
      { message: 'Sensitive provider failure details' },
      { status: 500, statusText: 'Server Error' },
    );

    expect(service.errorMessage()).toBe('Billing is temporarily unavailable. Please try again shortly.');
  });
});
