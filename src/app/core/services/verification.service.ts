import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize, Observable, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import {
  ResendVerificationRequest,
  ResendVerificationResponse,
  VerifyFeedbackRequest,
  VerifyFeedbackResponse,
} from '../models/verification.model';

@Injectable({ providedIn: 'root' })
export class VerificationService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);
  readonly pending = signal<{ feedbackId: string; email: string } | null>(null);
  readonly resendSeconds = signal(0);
  readonly isResending = signal(false);
  private resendTimer: number | null = null;

  verifyFeedback(request: VerifyFeedbackRequest): Observable<VerifyFeedbackResponse> {
    return this.http.post<VerifyFeedbackResponse>(`${this.api.baseUrl}/public/feedback/verify`, request);
  }

  resendVerification(request: ResendVerificationRequest): Observable<ResendVerificationResponse> {
    if (this.isResending() || this.resendSeconds() > 0) {
      return throwError(() => new Error('A verification email was already requested. Please wait before trying again.'));
    }

    this.isResending.set(true);
    return this.http
      .post<ResendVerificationResponse>(
        `${this.api.baseUrl}/public/feedback/resend-verification`,
        request,
      )
      .pipe(
        tap(() => this.startResendCooldown()),
        finalize(() => this.isResending.set(false)),
      );
  }

  private startResendCooldown(): void {
    this.resendSeconds.set(60);
    this.resendTimer = window.setInterval(() => {
      const seconds = this.resendSeconds() - 1;
      this.resendSeconds.set(seconds);
      if (seconds <= 0 && this.resendTimer !== null) {
        window.clearInterval(this.resendTimer);
        this.resendTimer = null;
      }
    }, 1000);
  }
}
