export type PaymentStatus =
  | 'SUCCESSFUL'
  | 'PENDING'
  | 'FAILED'
  | 'EXPIRED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'VOID';

export interface Payment {
  id: string;
  paymobTransactionId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paidAt: string | null;
  refundedAmount: number;
}

export interface PaymentHistoryResponse {
  data: Payment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

