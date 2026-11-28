import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PublicProject, SubmitFeedbackRequest, SubmitFeedbackResponse } from '../models/feedback.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);

  getPublicProject(slug: string): Observable<PublicProject> {
    return this.http.get<PublicProject>(
      `${this.api.baseUrl}/public/projects/${encodeURIComponent(slug)}`,
    );
  }

  submitFeedback(slug: string, request: SubmitFeedbackRequest): Observable<SubmitFeedbackResponse> {
    return this.http.post<SubmitFeedbackResponse>(
      `${this.api.baseUrl}/public/projects/${encodeURIComponent(slug)}/feedback`,
      request,
    );
  }
}
