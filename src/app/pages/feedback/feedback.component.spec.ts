import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { FeedbackComponent } from './feedback.component';

describe('FeedbackComponent', () => {
  let fixture: ComponentFixture<FeedbackComponent>;
  let component: FeedbackComponent;
  let http: HttpTestingController;
  let routeParams: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  const projectResponse = (options: {
    collectCustomerName?: boolean;
    collectCustomerEmail?: boolean;
    allowAnonymous?: boolean;
    requireVerification?: boolean;
  } = {}) => ({
    id: 'project-1',
    name: 'Customer feedback',
    businessName: 'Feedzony',
    description: null,
    publicSlug: 'sample',
    status: 'ACTIVE',
    form: {
      id: 'form-1',
      title: 'Share your feedback',
      description: null,
      collectCustomerName: options.collectCustomerName ?? true,
      collectCustomerEmail: options.collectCustomerEmail ?? true,
      requireVerification: options.requireVerification ?? false,
      allowAnonymous: options.allowAnonymous ?? false,
    },
  });

  beforeEach(() => {
    routeParams = new BehaviorSubject(convertToParamMap({ slug: 'sample' }));
    TestBed.configureTestingModule({
      imports: [FeedbackComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { paramMap: routeParams.asObservable() } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FeedbackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne('http://localhost:3000/api/v1/public/projects/sample').flush(projectResponse());
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
  });

  it('validates required identity, rating, email, and minimum comment length', () => {
    expect(component.feedbackForm.invalid).toBe(true);

    component.feedbackForm.patchValue({
      customerName: 'Customer',
      customerEmail: 'not-an-email',
      rating: 5,
      comment: 'Too short',
    });
    expect(component.feedbackForm.invalid).toBe(true);

    component.feedbackForm.patchValue({
      customerEmail: 'customer@example.com',
      comment: 'A sufficiently detailed review.',
    });
    expect(component.feedbackForm.valid).toBe(true);
  });

  it('submits feedback to the public project endpoint', () => {
    component.feedbackForm.setValue({
      customerName: 'Customer',
      customerEmail: 'customer@example.com',
      rating: 5,
      category: 'Service Quality',
      comment: 'A sufficiently detailed review.',
    });

    component.submitFeedback();

    const request = http.expectOne('http://localhost:3000/api/v1/public/projects/sample/feedback');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      customerName: 'Customer',
      customerEmail: 'customer@example.com',
      rating: 5,
      category: 'Service Quality',
      comment: 'A sufficiently detailed review.',
    });
    request.flush({ feedbackId: 'feedback-1', status: 'VERIFIED' });
    expect(component.submitted()).toBe(true);
  });

  it('clears identity validators when navigating to an anonymous project', () => {
    routeParams.next(convertToParamMap({ slug: 'anonymous' }));
    http.expectOne('http://localhost:3000/api/v1/public/projects/anonymous').flush(
      projectResponse({
        collectCustomerName: false,
        collectCustomerEmail: false,
        allowAnonymous: true,
      }),
    );

    component.feedbackForm.patchValue({ rating: 4, comment: 'A sufficiently detailed review.' });
    expect(component.feedbackForm.controls.customerName.valid).toBe(true);
    expect(component.feedbackForm.controls.customerEmail.valid).toBe(true);
    expect(component.feedbackForm.valid).toBe(true);
  });
});
