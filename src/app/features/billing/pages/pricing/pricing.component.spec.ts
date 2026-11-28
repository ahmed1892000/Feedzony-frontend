import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { BillingPlan } from '../../models/billing-plan.model';
import { BILLING_CONFIG } from '../../billing.config';
import { PricingComponent } from './pricing.component';

describe('PricingComponent checkout selection', () => {
  let http: HttpTestingController;
  let component: PricingComponent;

  const plan: BillingPlan = {
    id: 'pro',
    name: 'Pro',
    description: 'For growing businesses',
    billingInterval: 'month',
    billingCycle: 'MONTHLY',
    price: 2500,
    currency: 'USD',
    features: [],
    available: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [PricingComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    const fixture = TestBed.createComponent(PricingComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends an unauthenticated user to registration without opening checkout', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.selectPlan(plan);

    expect(navigate).toHaveBeenCalledWith(['/auth'], {
      queryParams: {
        mode: 'register',
        plan: 'pro',
        billingCycle: 'MONTHLY',
        returnUrl: '/billing/pricing',
      },
    });
    http.expectOne(`${BILLING_CONFIG.apiUrl}/plans`).flush([]);
    http.expectNone(`${BILLING_CONFIG.apiUrl}/checkout`);
  });

  it('does not request checkout for a plan that is unavailable', () => {
    http.expectOne(`${BILLING_CONFIG.apiUrl}/plans`).flush([]);
    component.selectPlan({ ...plan, available: false });
    http.expectNone(`${BILLING_CONFIG.apiUrl}/checkout`);
  });
});
