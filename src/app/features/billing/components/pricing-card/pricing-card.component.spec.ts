import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BillingPlan } from '../../models/billing-plan.model';
import { PricingCardComponent } from './pricing-card.component';

describe('PricingCardComponent', () => {
  let fixture: ComponentFixture<PricingCardComponent>;

  const plan: BillingPlan = {
    id: 'pro',
    name: 'Pro',
    description: 'For growing teams',
    billingInterval: 'month',
    billingCycle: 'MONTHLY',
    price: 2500,
    currency: 'USD',
    features: ['Project analytics'],
    limits: { projects: 25, feedbackSubmissions: -1 },
    available: true,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PricingCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingCardComponent);
    fixture.componentRef.setInput('plan', plan);
    fixture.componentRef.setInput('cycle', 'MONTHLY');
    fixture.detectChanges();
  });

  it('renders backend price and billing interval', () => {
    expect(fixture.nativeElement.textContent).toContain('$25.00');
    expect(fixture.nativeElement.textContent).toContain('/ month');
  });

  it('updates the displayed yearly price', () => {
    fixture.componentRef.setInput('plan', {
      ...plan,
      billingInterval: 'year',
      billingCycle: 'YEARLY',
      price: 29000,
    });
    fixture.componentRef.setInput('cycle', 'YEARLY');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('$290.00');
    expect(fixture.nativeElement.textContent).toContain('/ year');
  });

  it('emits plan selection', () => {
    let selected: BillingPlan | undefined;
    fixture.componentInstance.selectPlan.subscribe((value) => {
      selected = value;
    });

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();

    expect(selected?.id).toBe('pro');
  });
});
