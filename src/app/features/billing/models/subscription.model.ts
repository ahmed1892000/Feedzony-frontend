import { BillingCycle } from './billing-plan.model';

export type SubscriptionStatus =
  | 'ACTIVE'
  | 'TRIALING'
  | 'ON_TRIAL'
  | 'PAST_DUE'
  | 'ON_PAYMENT_FAILURE'
  | 'PAUSED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'UNPAID'
  | 'PENDING_CONFIRMATION'
  | 'active'
  | 'on_trial'
  | 'trialing'
  | 'past_due'
  | 'on_payment_failure'
  | 'paused'
  | 'cancelled'
  | 'expired'
  | 'unpaid'
  | 'pending_confirmation';

export interface Subscription {
  id: string;
  plan: string;
  planName: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  billingInterval: 'monthly' | 'yearly';
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  nextRenewalAt: string | null;
  cancelAtPeriodEnd: boolean;
  cancelledAt: string | null;
}
