import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { AuthService } from '../../core/services/auth.service';
import { CustomerComponent } from './customer.component';

describe('CustomerComponent', () => {
  let fixture: ComponentFixture<CustomerComponent>;
  let component: CustomerComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CustomerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            user: () => ({
              id: 'user-1',
              email: 'customer@example.com',
              firstName: 'Customer',
              lastName: null,
              fullName: 'Customer Account',
              accountType: 'CUSTOMER',
            }),
            logout: () => ({ subscribe: () => undefined }),
          },
        },
      ],
    });
    fixture = TestBed.createComponent(CustomerComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => fixture.destroy());

  it('opens a public feedback form from either a slug or its share link', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.feedbackLinkForm.setValue({ feedbackLink: 'my-business' });
    component.openFeedbackForm();
    expect(navigate).toHaveBeenLastCalledWith(['/feedback', 'my-business']);

    component.feedbackLinkForm.setValue({
      feedbackLink: 'https://feedzony.com/feedback/another-business',
    });
    component.openFeedbackForm();
    expect(navigate).toHaveBeenLastCalledWith(['/feedback', 'another-business']);
  });

  it('rejects links that do not point to a feedback form', () => {
    component.feedbackLinkForm.setValue({ feedbackLink: 'https://feedzony.com/projects/1' });
    component.openFeedbackForm();
    expect(component.errorMessage()).toContain('valid /feedback/:slug link');
  });
});
