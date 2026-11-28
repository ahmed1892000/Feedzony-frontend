import { Component, input } from '@angular/core';
import { BillingCycle, BillingPlan } from '../../models/billing-plan.model';
import { formatBillingMinorAmount } from '../../utils/billing-format.util';

@Component({
  selector: 'app-pricing-comparison',
  standalone: true,
  templateUrl: './pricing-comparison.component.html',
  styleUrl: './pricing-comparison.component.scss',
})
export class PricingComparisonComponent {
  readonly plans = input.required<BillingPlan[]>();
  readonly cycle = input.required<BillingCycle>();
  readonly formatAmount = formatBillingMinorAmount;

  limitKeys(): string[] {
    return [...new Set(this.plans().flatMap((plan) => Object.keys(plan.limits ?? {})))];
  }

  limitValue(plan: BillingPlan, key: string): string {
    const value = plan.limits?.[key];
    if (value == null) return 'Not available';
    if (value === true) return 'Included';
    if (value === false) return 'Not included';
    if (typeof value === 'number' && value < 0) return 'Unlimited';
    return String(value);
  }

  limitLabel(key: string): string {
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, (character) => character.toUpperCase());
  }

  price(plan: BillingPlan): number | null {
    return plan.price;
  }
}
