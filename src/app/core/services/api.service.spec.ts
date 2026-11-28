import { HttpErrorResponse } from '@angular/common/http';
import { ApiService } from './api.service';

describe('ApiService', () => {
  const service = new ApiService();

  it('joins backend validation messages', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { message: ['Email is invalid', 'Rating is required'] },
    });

    expect(service.getErrorMessage(error)).toBe('Email is invalid Rating is required');
  });

  it('returns clear messages for authorization and unavailable-server errors', () => {
    expect(service.getErrorMessage(new HttpErrorResponse({ status: 401 }))).toContain('session has expired');
    expect(service.getErrorMessage(new HttpErrorResponse({ status: 0 }))).toContain('backend is running');
  });
});
