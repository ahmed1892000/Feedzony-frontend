export function formatBillingAmount(
  amount: number,
  currency: string,
  locale = 'en-US',
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatBillingMinorAmount(
  amountInCents: number,
  currency: string,
  locale = 'en-US',
): string {
  return formatBillingAmount(amountInCents / 100, currency, locale);
}

export function formatBillingDate(
  value: string | null,
  locale = 'en-US',
): string {
  if (!value) return 'Not available';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function isTrustedPaymobUrl(
  value: string,
  trustedHosts: readonly string[] = ['accept.paymob.com'],
): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      trustedHosts.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}
