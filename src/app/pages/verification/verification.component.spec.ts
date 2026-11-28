import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { VerificationService } from '../../core/services/verification.service';
import { VerificationComponent } from './verification.component';

describe('VerificationComponent', () => {
  let fixture: ComponentFixture<VerificationComponent>;
  let component: VerificationComponent;
  let http: HttpTestingController;
  let queryParams: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  beforeEach(() => {
    queryParams = new BehaviorSubject(convertToParamMap({ token: 'verification-token' }));
    TestBed.configureTestingModule({
      imports: [VerificationComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParamMap: queryParams.asObservable() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(VerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
    vi.restoreAllMocks();
  });

  it('posts the query token to the verification endpoint', () => {
    const request = http.expectOne('http://localhost:3000/api/v1/public/feedback/verify');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ token: 'verification-token' });
    request.flush({ verified: true, message: 'Verified' });
    expect(component.state()).toBe('success');
  });

  it('shows an expired state when the backend returns an expired link error', () => {
    http
      .expectOne('http://localhost:3000/api/v1/public/feedback/verify')
      .flush({ message: 'Verification token expired' }, { status: 410, statusText: 'Gone' });
    expect(component.state()).toBe('expired');
  });

  it('resends verification using the pending feedback details', () => {
    http
      .expectOne('http://localhost:3000/api/v1/public/feedback/verify')
      .flush({ message: 'Verification token expired' }, { status: 410, statusText: 'Gone' });
    const verification = TestBed.inject(VerificationService);
    verification.pending.set({ feedbackId: 'feedback-1', email: 'customer@example.com' });
    vi.spyOn(window, 'setInterval').mockReturnValue(1);

    component.resendVerification();
    component.resendVerification();

    const request = http.expectOne('http://localhost:3000/api/v1/public/feedback/resend-verification');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      feedbackId: 'feedback-1',
      email: 'customer@example.com',
    });
    request.flush({ message: 'Email sent' });
    expect(verification.resendSeconds()).toBe(60);
    expect(verification.isResending()).toBe(false);
    component.resendVerification();
    http.expectNone('http://localhost:3000/api/v1/public/feedback/resend-verification');
  });
});
