import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { BillingCycle, BillingPlan } from '../../models/billing-plan.model';
import { BillingToggleComponent } from '../../components/billing-toggle/billing-toggle.component';
import { PricingCardComponent } from '../../components/pricing-card/pricing-card.component';
import { PricingComparisonComponent } from '../../components/pricing-comparison/pricing-comparison.component';
import { PricingFaqComponent } from '../../components/pricing-faq/pricing-faq.component';
import { BillingStateService } from '../../services/billing-state.service';
import { CheckoutFlowService } from '../../services/checkout-flow.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [
    RouterLink,
    BillingToggleComponent,
    PricingCardComponent,
    PricingComparisonComponent,
    PricingFaqComponent,
  ],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.scss',
})
export class PricingComponent {
  private readonly billingState = inject(BillingStateService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly checkout = inject(CheckoutFlowService);

  readonly cycle = signal<BillingCycle>('MONTHLY');
  readonly selectedPlan = signal<BillingPlan | null>(null);
  readonly plans = this.billingState.plans;
  readonly subscription = this.billingState.subscription;
  readonly isLoading = this.billingState.isLoading;
  readonly errorMessage = this.billingState.errorMessage;
  readonly checkoutStatus = this.checkout.status;
  readonly checkoutError = this.checkout.errorMessage;

  constructor() {
    const continueCheckout =
      this.route.snapshot.queryParamMap.get('continueCheckout') === '1';
    const requestedPlanId = this.route.snapshot.queryParamMap.get('plan');
    const requestedCycle = this.route.snapshot.queryParamMap.get('billingCycle');

    this.billingState.loadPlans().subscribe({
      next: (plans) => {
        if (!continueCheckout || !this.auth.isAuthenticated() || !requestedPlanId) return;
        const cycle: BillingCycle =
          requestedCycle === 'YEARLY' ? 'YEARLY' : 'MONTHLY';
        const plan = plans.find(
          (candidate) =>
            candidate.id === requestedPlanId &&
            candidate.billingCycle === cycle &&
            candidate.available,
        );
        if (!plan) return;
        this.cycle.set(cycle);
        this.selectPlan(plan);
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {
            plan: null,
            billingCycle: null,
            continueCheckout: null,
          },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      },
      error: () => undefined,
    });

    if (this.auth.isAuthenticated()) {
      this.billingState.loadSubscription().subscribe({
        error: () => undefined,
      });
    }
  }

  setCycle(cycle: BillingCycle): void {
    this.cycle.set(cycle);
  }

  availablePlans(): BillingPlan[] {
    return this.plans().filter(
      (plan) => plan.available && plan.billingCycle === this.cycle(),
    );
  }

  selectPlan(plan: BillingPlan): void {
    if (!plan.available || plan.billingCycle !== this.cycle() || plan.price === null) {
      return;
    }

    if (!this.auth.isAuthenticated()) {
      void this.router.navigate(['/auth'], {
        queryParams: {
          mode: 'register',
          plan: plan.id,
          billingCycle: this.cycle(),
          returnUrl: '/billing/pricing',
        },
      });
      return;
    }

    this.selectedPlan.set(plan);
    this.checkout.beginCheckout(plan, this.cycle()).subscribe({
      next: (url) => window.location.assign(url),
      error: () => undefined,
    });
  }

  retryCheckout(): void {
    const plan = this.selectedPlan();
    if (!plan) return;
    this.checkout.reset();
    this.selectPlan(plan);
  }
}
