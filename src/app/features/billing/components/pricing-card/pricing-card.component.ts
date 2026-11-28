import { Component, input, output } from '@angular/core';
import { BillingCycle, BillingPlan } from '../../models/billing-plan.model';
import { Subscription } from '../../models/subscription.model';
import { formatBillingMinorAmount } from '../../utils/billing-format.util';

@Component({
  selector: 'app-pricing-card',
  standalone: true,
  templateUrl: './pricing-card.component.html',
  styleUrl: './pricing-card.component.scss',
})
export class PricingCardComponent {
  readonly plan = input.required<BillingPlan>();
  readonly cycle = input.required<BillingCycle>();
  readonly subscription = input<Subscription | null>(null);
  readonly loading = input(false);
  readonly selectPlan = output<BillingPlan>();

  readonly formatAmount = formatBillingMinorAmount;

  price(): number | null {
    return this.plan().price;
  }

  isCurrentPlan(): boolean {
    return this.subscription()?.plan === this.plan().id;
  }

  isFreePlan(): boolean {
    return this.plan().price === 0;
  }

  actionLabel(): string {
    if (this.isCurrentPlan()) return 'Current Plan';
    if (this.isFreePlan()) return 'Get Started';
    return 'Subscribe';
  }

  canSelect(): boolean {
    return (
      this.plan().available &&
      this.plan().billingCycle === this.cycle() &&
      this.plan().price !== null &&
      !this.isCurrentPlan()
    );
  }

  limitEntries(): Array<[string, number | string | boolean | null | undefined]> {
    return Object.entries(this.plan().limits ?? {});
  }

  formatLimitKey(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (character) => character.toUpperCase());
  }

  formatLimitValue(value: number | string | boolean | null | undefined): string {
    if (value == null) return 'Not available';
    if (value === true) return 'Included';
    if (value === false) return 'Not included';
    if (typeof value === 'number' && value < 0) return 'Unlimited';
    return String(value);
  }
}
