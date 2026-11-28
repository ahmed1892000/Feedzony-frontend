import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

interface PublicBusiness {
  businessName: string;
  projects: Array<{ id: string; name: string; publicSlug: string }>;
}

interface PublicReview {
  id: string;
  customerName: string | null;
  rating: number;
  category: string;
  comment: string;
  createdAt: string;
}

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css',
})
export class CustomerComponent {
  private readonly http = inject(HttpClient);
  private readonly apiBase = `${environment.apiUrl}`;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  readonly user = this.auth.user;
  readonly errorMessage = signal('');
  readonly feedbackLinkForm = this.formBuilder.nonNullable.group({
    feedbackLink: ['', Validators.required],
  });
  readonly businesses = signal<PublicBusiness[]>([]);
  readonly reviews = signal<PublicReview[]>([]);
  readonly selectedBusiness = signal<PublicBusiness | null>(null);

  constructor() {
    this.http.get<PublicBusiness[]>(`${this.apiBase}/public/businesses`).subscribe({
      next: (businesses) => this.businesses.set(businesses),
    });
  }

  loadReviews(publicSlug: string): void {
    this.http
      .get<PublicReview[]>(
        `${this.apiBase}/public/projects/${encodeURIComponent(publicSlug)}/reviews`,
      )
      .subscribe({
        next: (reviews) => {
          this.reviews.set(reviews);
          this.selectedBusiness.set(
            this.businesses().find((business) =>
              business.projects.some((project) => project.publicSlug === publicSlug),
            ) ?? null,
          );
        },
        error: () => this.errorMessage.set('Could not load reviews. Please try again.'),
      });
  }

  openFeedbackFormFromSlug(publicSlug: string): void {
    void this.router.navigate(['/feedback', publicSlug]);
  }

  openFeedbackForm(): void {
    if (this.feedbackLinkForm.invalid) {
      this.feedbackLinkForm.markAllAsTouched();
      return;
    }

    const value = this.feedbackLinkForm.controls.feedbackLink.value.trim();
    const slug = this.getSlug(value);
    if (!slug) {
      this.errorMessage.set('Enter a feedback slug or a valid /feedback/:slug link.');
      return;
    }

    this.errorMessage.set('');
    void this.router.navigate(['/feedback', slug]);
  }

  logout(): void {
    this.auth.logout().subscribe({
      error: () => this.errorMessage.set('Could not sign out. Please try again.'),
    });
  }

  private getSlug(value: string): string | null {
    let slug = value;
    if (/^https?:\/\//i.test(value)) {
      try {
        const segments = new URL(value).pathname.split('/').filter(Boolean);
        if (segments.length !== 2 || segments[0] !== 'feedback') return null;
        slug = segments[1];
      } catch {
        return null;
      }
    } else if (value.includes('/')) {
      const segments = value.split('/').filter(Boolean);
      if (segments.length !== 2 || segments[0] !== 'feedback') return null;
      slug = segments[1];
    }

    return /^[a-zA-Z0-9_-]+$/.test(slug) && slug !== 'undefined' && slug !== 'null'
      ? slug
      : null;
  }
}
