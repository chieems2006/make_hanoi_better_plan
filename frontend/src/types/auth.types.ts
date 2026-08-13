export type UserRole = 'CITIZEN' | 'STAFF' | 'ADMIN';
export type UserStatus = 'active' | 'inactive' | 'locked';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: UserRole;
  status?: UserStatus;
  departmentId?: string | null;
  wardIds?: string[];
  avatarUrl?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  consentAccepted: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

export interface RegisterResponse {
  user: UserProfile;
  accessToken?: string;
}

export interface RefreshSessionResponse {
  accessToken: string;
  user?: UserProfile;
}
