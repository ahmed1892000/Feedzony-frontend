import { getBillingStatusPresentation } from './billing-status.util';

describe('getBillingStatusPresentation', () => {
  it('presents backend subscription states without treating pending as active', () => {
    expect(getBillingStatusPresentation('ACTIVE').label).toBe('Active');
    expect(getBillingStatusPresentation('ON_TRIAL').label).toBe('On trial');
    expect(getBillingStatusPresentation('CANCELLED').label).toBe('Cancelled');
    expect(getBillingStatusPresentation('UNPAID').tone).toBe('danger');
  });
});
