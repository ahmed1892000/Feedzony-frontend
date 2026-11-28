import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { PublicProject, SubmitFeedbackResponse } from '../../core/models/feedback.model';
import { FeedbackService } from '../../core/services/feedback.service';
import { VerificationService } from '../../core/services/verification.service';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.css',
})
export class FeedbackComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly feedbackService = inject(FeedbackService);
  readonly verificationService = inject(VerificationService);
  private readonly api = inject(ApiService);

  readonly project = signal<PublicProject | null>(null);
  readonly publicSlug = signal('');
  readonly isLoading = signal(true);
  readonly isSubmitting = signal(false);
  readonly submitted = signal(false);
  readonly verificationPending = signal(false);
  readonly errorMessage = signal('');
  readonly submittedResponse = signal<SubmitFeedbackResponse | null>(null);

  readonly feedbackForm = this.fb.nonNullable.group({
    customerName: [''],
    customerEmail: [''],
    rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    category: ['Service Quality', Validators.required],
    comment: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(3000)]],
  });

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug')?.trim() ?? '';
      this.project.set(null);
      this.errorMessage.set('');
      this.isLoading.set(false);
      this.feedbackForm.reset({
        customerName: '',
        customerEmail: '',
        rating: 0,
        category: 'Service Quality',
        comment: '',
      });

      if (!this.isValidPublicSlug(slug)) {
        this.publicSlug.set('');
        this.errorMessage.set('This public feedback link is invalid or incomplete.');
        return;
      }

      this.publicSlug.set(slug);
      this.isLoading.set(true);
      this.loadProject(slug);
    });
  }

  private isValidPublicSlug(slug: string): boolean {
    return slug.length > 0 && slug !== 'undefined' && slug !== 'null';
  }

  loadProject(slug: string): void {
    this.feedbackService.getPublicProject(slug).subscribe({
      next: (project) => {
        if (this.publicSlug() !== slug) return;
        const rawStatus = String(project.status ?? '').trim().toUpperCase();
        const normalizedStatus = rawStatus
          ? rawStatus === 'ACTIVE'
            ? 'ACTIVE'
            : 'INACTIVE'
          : 'ACTIVE';
        const normalizedProject = {
          ...project,
          status: normalizedStatus,
        };
        this.project.set(normalizedProject);
        if (normalizedProject.status !== 'ACTIVE') {
          this.errorMessage.set('This feedback project is currently inactive.');
        }
        const nameRequired =
          project.form.collectCustomerName && !project.form.allowAnonymous;
        const emailRequired =
          project.form.requireVerification ||
          (project.form.collectCustomerEmail && !project.form.allowAnonymous);
        this.feedbackForm.controls.customerName.setValidators(
          project.form.collectCustomerName
            ? [...(nameRequired ? [Validators.required] : []), Validators.maxLength(80)]
            : [],
        );
        this.feedbackForm.controls.customerEmail.setValidators(
          project.form.collectCustomerEmail || project.form.requireVerification
            ? [...(emailRequired ? [Validators.required] : []), Validators.email, Validators.maxLength(254)]
            : [],
        );
        this.feedbackForm.controls.customerName.updateValueAndValidity();
        this.feedbackForm.controls.customerEmail.updateValueAndValidity();
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        if (this.publicSlug() !== slug) return;
        this.errorMessage.set(
          error instanceof HttpErrorResponse && error.status === 404
            ? 'This public feedback link is invalid or may have been removed.'
            : this.api.getErrorMessage(error),
        );
        this.isLoading.set(false);
      },
    });
  }

  setRating(value: number): void {
    this.feedbackForm.patchValue({ rating: value });
  }

  isActive(): boolean {
    return String(this.project()?.status ?? '').toUpperCase() === 'ACTIVE';
  }

  submitFeedback(): void {
    const project = this.project();
    if (!project || !this.isActive() || this.isSubmitting()) return;
    const slug = this.publicSlug();
    if (!this.isValidPublicSlug(slug)) {
      this.errorMessage.set('This public feedback link is invalid or incomplete.');
      return;
    }
    if (this.feedbackForm.invalid) {
      this.feedbackForm.markAllAsTouched();
      return;
    }
    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const value = this.feedbackForm.getRawValue();
    this.feedbackService
      .submitFeedback(slug, {
        customerName: value.customerName || undefined,
        customerEmail: value.customerEmail || undefined,
        rating: value.rating,
        category: value.category,
        comment: value.comment,
      })
      .subscribe({
        next: (response) => {
          this.submittedResponse.set(response);
          this.submitted.set(true);
          const pending =
            response.status === 'PENDING' ||
            response.requiresVerification === true ||
            project.form.requireVerification;
          this.verificationPending.set(pending);
          if (pending) {
            this.verificationService.pending.set({
              feedbackId: response.feedbackId,
              email: response.customerEmail ?? value.customerEmail,
            });
          }
          this.isSubmitting.set(false);
        },
        error: (error: unknown) => {
          this.errorMessage.set(this.api.getErrorMessage(error, 'Feedback could not be submitted.'));
          this.isSubmitting.set(false);
        },
      });
  }

  resendVerification(): void {
    const pending = this.verificationService.pending();
    if (!pending || this.verificationService.resendSeconds() > 0 || this.verificationService.isResending()) return;
    this.verificationService.resendVerification(pending).subscribe({
      next: () => {
        this.errorMessage.set('');
      },
      error: (error: unknown) =>
        this.errorMessage.set(this.api.getErrorMessage(error, 'Could not resend verification email.')),
    });
  }
}
