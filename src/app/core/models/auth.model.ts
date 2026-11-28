export type AccountType = 'CUSTOMER' | 'BUSINESS_OWNER';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  accountType: AccountType;
  fullName: string | null;
  companyName: string | null;
}

export interface AuthTokensResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface RegisterRequest {
  accountType: AccountType;
  email: string;
  password: string;
  fullName: string;
  companyName?: string;
  termsAccepted: true;
  firstName?: string;
  lastName?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  accountType: AccountType;
}

export interface LogoutResponse {
  message: string;
}
