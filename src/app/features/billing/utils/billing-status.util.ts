import { SubscriptionStatus } from '../models/subscription.model';

export interface BillingStatusPresentation {
  label: string;
  tone: 'positive' | 'warning' | 'neutral' | 'danger';
  description: string;
}

export function getBillingStatusPresentation(
  status: SubscriptionStatus,
): BillingStatusPresentation {
  const normalized = String(status).toUpperCase().replaceAll('-', '_');
  const presentations: Record<string, BillingStatusPresentation> = {
    ACTIVE: {
      label: 'Active',
      tone: 'positive',
      description: 'Your subscription is active.',
    },
    TRIALING: {
      label: 'On trial',
      tone: 'positive',
      description: 'Your trial is active.',
    },
    PAST_DUE: {
      label: 'Past due',
      tone: 'warning',
      description: 'Payment needs attention.',
    },
    PAUSED: {
      label: 'Paused',
      tone: 'warning',
      description: 'Your subscription is paused.',
    },
    CANCELLED: {
      label: 'Cancelled',
      tone: 'neutral',
      description: 'Your subscription is cancelled.',
    },
    EXPIRED: {
      label: 'Expired',
      tone: 'danger',
      description: 'Your subscription has expired.',
    },
    UNPAID: {
      label: 'Unpaid',
      tone: 'danger',
      description: 'Payment is overdue. Please review your billing details.',
    },
    PENDING_CONFIRMATION: {
      label: 'Pending confirmation',
      tone: 'warning',
      description: 'We are waiting for payment confirmation.',
    },
    ON_TRIAL: {
      label: 'On trial',
      tone: 'positive',
      description: 'Your trial is active.',
    },
    ON_PAYMENT_FAILURE: {
      label: 'Past due',
      tone: 'warning',
      description: 'Payment needs attention.',
    },
  };

  return presentations[normalized] ?? {
    label: String(status).replaceAll('_', ' '),
    tone: 'neutral',
    description: 'Subscription status is not yet available.',
  };
}
