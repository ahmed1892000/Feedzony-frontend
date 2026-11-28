import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthComponent } from './auth.component';

describe('AuthComponent', () => {
  let fixture: ComponentFixture<AuthComponent>;
  let component: AuthComponent;
  let http: HttpTestingController;

  const authResponse = (accountType: 'CUSTOMER' | 'BUSINESS_OWNER') => ({
    user: {
      id: 'user-1',
      email: 'person@example.com',
      firstName: 'Taylor',
      lastName: 'Example',
      accountType,
      fullName: 'Taylor Example',
      companyName: accountType === 'BUSINESS_OWNER' ? 'Example Inc.' : null,
    },
    accessToken: 'access-token',
    refreshToken: 'refresh-token',
    tokenType: 'Bearer',
    expiresIn: 900,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AuthComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AuthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
  });

  it('defaults registration to customer and omits the Team Size control', () => {
    component.selectMode('register');
    expect(component.accountType()).toBe('CUSTOMER');
    expect('teamSize' in component.registerForm.controls).toBe(false);
    expect(component.registerForm.controls.companyName.valid).toBe(true);
  });

  it('registers customers using the backend DTO and opens the customer portal', async () => {
    component.selectMode('register');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.registerForm.setValue({
      fullName: 'Taylor Example',
      companyName: '',
      email: 'person@example.com',
      password: 'StrongPass1!',
      termsAccepted: true,
    });

    component.register();

    const request = http.expectOne('http://localhost:3000/api/v1/auth/register');
    expect(request.request.body).toEqual({
      accountType: 'CUSTOMER',
      email: 'person@example.com',
      password: 'StrongPass1!',
      fullName: 'Taylor Example',
      termsAccepted: true,
      firstName: 'Taylor',
      lastName: 'Example',
    });
    request.flush(authResponse('CUSTOMER'));
    expect(navigate).toHaveBeenCalledWith(['/customer']);
    expect(component.user()?.accountType).toBe('CUSTOMER');
  });

  it('requires a business name for business-owner registration', () => {
    component.selectMode('register');
    component.selectAccountType('BUSINESS_OWNER');
    expect(component.registerForm.controls.companyName.hasError('required')).toBe(true);
  });

  it('offers a safe retry when registration is temporarily unavailable', () => {
    component.selectMode('register');
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.registerForm.setValue({
      fullName: 'Taylor Example',
      companyName: '',
      email: 'person@example.com',
      password: 'StrongPass1!',
      termsAccepted: true,
    });

    component.register();
    http.expectOne('http://localhost:3000/api/v1/auth/register').flush(
      { message: 'The database is temporarily unavailable' },
      { status: 503, statusText: 'Service Unavailable' },
    );

    expect(component.errorMessage()).toBe(
      'Registration is temporarily unavailable. Please try again in a moment.',
    );
    expect(component.canRetryRegistration()).toBe(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Try registration again');

    component.retryRegistration();
    const retry = http.expectOne('http://localhost:3000/api/v1/auth/register');
    expect(retry.request.body.email).toBe('person@example.com');
    retry.flush(authResponse('CUSTOMER'));
  });

  it('signs business owners into the business dashboard', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    component.selectLoginAccountType('BUSINESS_OWNER');
    component.loginForm.setValue({
      email: 'owner@example.com',
      password: 'StrongPass1!',
    });

    component.login();

    const request = http.expectOne('http://localhost:3000/api/v1/auth/login');
    expect(request.request.body).toEqual({
      email: 'owner@example.com',
      password: 'StrongPass1!',
      accountType: 'BUSINESS_OWNER',
    });
    request.flush(authResponse('BUSINESS_OWNER'));
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('rejects a login when the selected account type does not match the backend role', () => {
    component.loginForm.setValue({
      email: 'owner@example.com',
      password: 'StrongPass1!',
    });
    component.login();
    http
      .expectOne('http://localhost:3000/api/v1/auth/login')
      .flush(authResponse('BUSINESS_OWNER'));

    const logout = http.expectOne('http://localhost:3000/api/v1/auth/logout');
    expect(logout.request.body).toEqual({ refreshToken: 'refresh-token' });
    logout.flush({ message: 'Logged out' });
    expect(component.errorMessage()).toContain('registered as a business owner');
    expect(component.user()).toBeNull();
  });
});
