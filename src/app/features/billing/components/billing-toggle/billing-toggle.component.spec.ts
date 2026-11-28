import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BillingToggleComponent } from './billing-toggle.component';

describe('BillingToggleComponent', () => {
  let fixture: ComponentFixture<BillingToggleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillingToggleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BillingToggleComponent);
    fixture.componentRef.setInput('cycle', 'MONTHLY');
    fixture.componentRef.setInput('yearlyEnabled', true);
    fixture.detectChanges();
  });

  it('shows the monthly option as active', () => {
    const monthly = fixture.nativeElement.querySelector(
      'button[aria-checked="true"]',
    ) as HTMLButtonElement;
    expect(monthly.textContent).toContain('Monthly');
  });

  it('emits a yearly billing selection', () => {
    let selected: string | undefined;
    fixture.componentInstance.cycleChange.subscribe((cycle) => {
      selected = cycle;
    });

    const yearly = [...fixture.nativeElement.querySelectorAll('button')]
      .find((button: HTMLButtonElement) => button.textContent.includes('Yearly')) as HTMLButtonElement;
    yearly.click();

    expect(selected).toBe('YEARLY');
  });
});
