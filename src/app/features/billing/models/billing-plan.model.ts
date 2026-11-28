export type BillingCycle = 'MONTHLY' | 'YEARLY';

export interface BillingPlanLimits {
  projects?: number | null;
  feedbackSubmissions?: number | null;
  teamMembers?: number | null;
  storageMb?: number | null;
  [key: string]: number | string | boolean | null | undefined;
}

export interface BillingPlan {
  id: string;
  name: string;
  description: string;
  billingInterval: 'month' | 'year';
  billingCycle: BillingCycle;
  price: number | null;
  currency: string | null;
  features: string[];
  limits?: BillingPlanLimits;
  recommended?: boolean;
  available: boolean;
}

export interface BillingPlanDetails {
  id: string;
  name: string;
  description: string;
  features: string[];
  limits: Record<string, number>;
  monthlyAmountCents: number;
  yearlyAmountCents: number;
  active: boolean;
}
