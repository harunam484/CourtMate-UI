export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  userType: 'LAWYER' | 'STUDENT' | 'ADMIN';
  acceptedTerms: boolean;
  acceptedDisclaimer: boolean;
  // Lawyer only
  nbaNumber?: string;
  nbaBranch?: string;
  practiceLocation?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ApproveUserDto {
  approvalStatus: 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: 'LAWYER' | 'STUDENT' | 'ADMIN';
  tier: string;
  isEmailVerified: boolean;
  isActive: boolean;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  phoneNumber?: string;
  nbaNumber?: string;
  nbaBranch?: string;
  practiceLocation?: string;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface AuthMessageResponse {
  message: string;
}

export interface PendingLawyersResponse {
  data: AuthUser[];
}