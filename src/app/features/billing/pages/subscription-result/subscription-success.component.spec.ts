import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SubscriptionSuccessComponent } from './subscription-success.component';

describe('SubscriptionSuccessComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionSuccessComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('does not present a provider return as proof of payment', () => {
    const fixture = TestBed.createComponent(SubscriptionSuccessComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('cannot confirm a payment');
    expect(fixture.nativeElement.textContent).toContain('View payment history');
  });
});
