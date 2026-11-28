import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SubscriptionCancelledComponent } from './subscription-cancelled.component';

describe('SubscriptionCancelledComponent', () => {
  it('explains that cancellation leaves the existing subscription unchanged', async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionCancelledComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SubscriptionCancelledComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Your existing subscription');
    expect(fixture.nativeElement.querySelector('a')?.getAttribute('href')).toBe(
      '/billing/pricing',
    );
  });
});
