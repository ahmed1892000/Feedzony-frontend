import { Component, input, output } from '@angular/core';
import { BillingCycle } from '../../models/billing-plan.model';

@Component({
  selector: 'app-billing-toggle',
  standalone: true,
  templateUrl: './billing-toggle.component.html',
  styleUrl: './billing-toggle.component.scss',
})
export class BillingToggleComponent {
  readonly cycle = input.required<BillingCycle>();
  readonly yearlyEnabled = input(false);
  readonly cycleChange = output<BillingCycle>();
}
