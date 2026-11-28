import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-subscription-cancelled',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './subscription-cancelled.component.html',
  styleUrl: './subscription-result.component.scss',
})
export class SubscriptionCancelledComponent {}
