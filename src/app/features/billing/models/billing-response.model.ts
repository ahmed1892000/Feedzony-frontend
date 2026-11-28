import { BillingCycle, BillingPlan } from './billing-plan.model';
import { Subscription } from './subscription.model';

export type BillingPlansResponse = BillingPlan[];

export interface CheckoutRequest {
  plan: string;
  billingCycle: BillingCycle;
}

export interface CheckoutResponse {
  url: string;
  checkoutId: string;
  paymobIntentionId: string | null;
}

export interface SubscriptionResponse {
  subscription: Subscription | null;
  recurringCapability: string;
}


