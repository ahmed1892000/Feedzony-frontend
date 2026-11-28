import { environment } from '../../../environments/environment';

export const BILLING_CONFIG = {
  apiUrl: `${environment.apiUrl}/billing`,
  trustedCheckoutHosts: ['accept.paymob.com'],
} as const;
