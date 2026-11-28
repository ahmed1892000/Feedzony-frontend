import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { BillingApiService } from '../../services/billing-api.service';
import { Subscription } from '../../models/subscription.model';
import { getBillingStatusPresentation } from '../../utils/billing-status.util';
import { formatBillingDate } from '../../utils/billing-format.util';

@Component({
  selector: 'app-subscription-panel',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './subscription-panel.component.html',
  styleUrl: './subscription-panel.component.scss',
})
export class SubscriptionPanelComponent {
  private readonly billingApi = inject(BillingApiService);
  private readonly api = inject(ApiService);

  readonly subscription = signal<Subscription | null>(null);
  readonly recurringCapability = signal('');
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly statusView = getBillingStatusPresentation;
  readonly formatDate = formatBillingDate;

  constructor() {
    this.loadSubscription();
  }

  loadSubscription(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.billingApi.getSubscription().subscribe({
      next: (response) => {
        this.subscription.set(response.subscription ?? null);
        this.recurringCapability.set(response.recurringCapability ?? '');
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(this.api.getErrorMessage(error, 'Could not load billing details.'));
        this.isLoading.set(false);
      },
    });
  }
}
