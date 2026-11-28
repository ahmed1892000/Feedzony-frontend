export interface VerifyFeedbackRequest {
  token: string;
}

export interface VerifyFeedbackResponse {
  verified?: boolean;
  status?: 'VERIFIED';
  message?: string;
}

export interface ResendVerificationRequest {
  feedbackId: string;
  email: string;
}

export interface ResendVerificationResponse {
  message?: string;
  success?: boolean;
}
