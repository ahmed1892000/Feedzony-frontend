import {
  formatBillingAmount,
  formatBillingDate,
  formatBillingMinorAmount,
  isTrustedPaymobUrl,
} from './billing-format.util';

describe('billing format utilities', () => {
  it('formats a currency amount', () => {
    expect(formatBillingAmount(29.99, 'USD', 'en-US')).toBe('$29.99');
    expect(formatBillingMinorAmount(2999, 'USD', 'en-US')).toBe('$29.99');
  });

  it('formats valid dates and rejects missing or invalid dates', () => {
    expect(formatBillingDate('2026-11-27T12:00:00Z', 'en-US')).toContain('2026');
    expect(formatBillingDate(null)).toBe('Not available');
    expect(formatBillingDate('invalid')).toBe('Not available');
  });

  it('accepts only HTTPS Paymob checkout URLs', () => {
    expect(
      isTrustedPaymobUrl('https://accept.paymob.com/unifiedcheckout?clientSecret=test'),
    ).toBe(true);
    expect(isTrustedPaymobUrl('http://accept.paymob.com/unifiedcheckout')).toBe(false);
    expect(isTrustedPaymobUrl('https://example.com/paymob')).toBe(false);
  });
});
