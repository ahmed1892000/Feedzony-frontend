import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { BillingApiService } from '../../services/billing-api.service';
import { PaymentHistoryResponse } from '../../models/payment.model';
import { formatBillingDate, formatBillingMinorAmount } from '../../utils/billing-format.util';

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './payment-history.component.html',
  styleUrl: './payments.component.scss',
})
export class PaymentHistoryComponent {
  private readonly billingApi = inject(BillingApiService);
  private readonly api = inject(ApiService);

  readonly history = signal<PaymentHistoryResponse | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly formatDate = formatBillingDate;
  readonly formatAmount = formatBillingMinorAmount;

  constructor() {
    this.load();
  }

  load(page = 1): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.billingApi.getPaymentHistory(page).subscribe({
      next: (history) => {
        this.history.set(history);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error, 'Could not load payment history.'));
        this.isLoading.set(false);
      },
    });
  }

  changePage(page: number): void {
    const pagination = this.history()?.pagination;
    if (!pagination || page < 1 || page > pagination.totalPages) return;
    this.load(page);
  }
}
