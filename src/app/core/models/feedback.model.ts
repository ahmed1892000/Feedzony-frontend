export type FeedbackStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface Feedback {
  id: string;
  projectId: string;
  customerName: string | null;
  customerEmail: string | null;
  rating: number;
  category: string;
  comment: string;
  verificationStatus: FeedbackStatus;
  createdAt: string;
}

export interface PublicProject {
  id: string;
  name: string;
  businessName: string;
  description: string | null;
  publicSlug: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'active' | 'inactive' | string | null;
  form: {
    id: string;
    title: string;
    description: string | null;
    collectCustomerName: boolean;
    collectCustomerEmail: boolean;
    requireVerification: boolean;
    allowAnonymous: boolean;
  };
}

export interface SubmitFeedbackRequest {
  customerName?: string;
  customerEmail?: string;
  rating: number;
  category: string;
  comment: string;
}

export interface SubmitFeedbackResponse {
  feedbackId: string;
  status: FeedbackStatus;
  customerEmail?: string | null;
  message?: string;
  requiresVerification?: boolean;
}
