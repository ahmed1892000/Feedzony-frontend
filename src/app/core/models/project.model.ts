export type ProjectStatus = 'ACTIVE' | 'INACTIVE';

export interface FeedbackForm {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  collectCustomerName: boolean;
  collectCustomerEmail: boolean;
  requireVerification: boolean;
  allowAnonymous: boolean;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  businessName: string;
  publicSlug: string;
  status: ProjectStatus;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  form: FeedbackForm;
  _count?: { feedbacks: number };
  feedbackCount?: number;
}

export interface CreateProjectRequest {
  name: string;
  businessName: string;
  description?: string;
  collectCustomerName: boolean;
  collectCustomerEmail: boolean;
  requireVerification: boolean;
  allowAnonymous: boolean;
}

export type UpdateProjectRequest = Partial<CreateProjectRequest & { status: ProjectStatus }>;
