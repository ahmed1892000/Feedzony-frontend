import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { VerificationService } from '../../core/services/verification.service';
import { ApiService } from '../../core/services/api.service';

type VerificationState = 'verifying' | 'success' | 'invalid' | 'expired' | 'error';

@Component({
  selector: 'app-verification',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './verification.component.html',
  styleUrl: './verification.component.css',
})
export class VerificationComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly verificationService = inject(VerificationService);
  private readonly api = inject(ApiService);

  readonly state = signal<VerificationState>('verifying');
  readonly message = signal('');

  private token = '';
  private verificationAttempt = 0;

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      this.token = params.get('token')?.trim() ?? '';
      this.verify(this.token);
    });
  }

  retry(): void {
    this.verify(this.token);
  }

  private verify(token: string): void {
    const attempt = ++this.verificationAttempt;
    if (!token) {
      this.state.set('invalid');
      this.message.set('The verification link does not contain a valid token.');
      return;
    }
    this.state.set('verifying');
    this.verificationService.verifyFeedback({ token }).subscribe({
      next: (response) => {
        if (attempt !== this.verificationAttempt) return;
        this.state.set('success');
        this.message.set(response.message ?? 'Your email has been verified successfully.');
        this.verificationService.pending.set(null);
      },
      error: (error: unknown) => {
        if (attempt === this.verificationAttempt) this.handleError(error);
      },
    });
  }

  resendVerification(): void {
    const pending = this.verificationService.pending();
    if (
      !pending ||
      this.verificationService.isResending() ||
      this.verificationService.resendSeconds() > 0
    ) return;

    this.verificationService.resendVerification(pending).subscribe({
      next: (response) => {
        this.message.set(response.message ?? 'A new verification email has been sent.');
      },
      error: (error: unknown) => {
        this.message.set(this.api.getErrorMessage(error, 'Could not resend verification email.'));
      },
    });
  }

  private handleError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      const text = this.api.getErrorMessage(error);
      if (error.status === 410 || /expired/i.test(text)) {
        this.state.set('expired');
        this.message.set('This verification link has expired.');
      } else if (error.status === 400 || error.status === 404 || /invalid|token/i.test(text)) {
        this.state.set('invalid');
        this.message.set('This verification token is invalid.');
      } else {
        this.state.set('error');
        this.message.set(text);
      }
    } else {
      this.state.set('error');
      this.message.set('The verification server could not be reached.');
    }
  }
}
