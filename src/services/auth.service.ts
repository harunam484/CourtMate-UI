import API, { baseUrl } from '@/services/axios';
import {
  RegisterDto,
  LoginDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
  ApproveUserDto,
  LoginResponse,
  AuthMessageResponse,
  AuthUser,
} from '@/types/auth';

const BASE = `${baseUrl}/auth`;

export const authService = {
  register: async (payload: RegisterDto): Promise<AuthMessageResponse> => {
    const { data } = await API.post(`${BASE}/register`, payload);
    return data;
  },

  login: async (payload: LoginDto): Promise<LoginResponse> => {
    const { data } = await API.post(`${BASE}/login`, payload);
    return data;
  },

  verifyEmail: async (token: string): Promise<AuthMessageResponse> => {
    const { data } = await API.get(`${BASE}/verify-email/${token}`);
    return data;
  },

  forgotPassword: async (payload: ForgotPasswordDto): Promise<AuthMessageResponse> => {
    const { data } = await API.post(`${BASE}/forgot-password`, payload);
    return data;
  },

  resetPassword: async (payload: ResetPasswordDto): Promise<AuthMessageResponse> => {
    const { data } = await API.post(`${BASE}/reset-password`, payload);
    return data;
  },

  getProfile: async (): Promise<AuthUser> => {
    const { data } = await API.get(`${BASE}/profile`);
    return data;
  },

  changePassword: async (payload: ChangePasswordDto): Promise<AuthMessageResponse> => {
    const { data } = await API.patch(`${BASE}/change-password`, payload);
    return data;
  },

  getPendingLawyers: async (): Promise<AuthUser[]> => {
    const { data } = await API.get(`${BASE}/admin/pending-lawyers`);
    return data;
  },

  approveUser: async (userId: string, payload: ApproveUserDto): Promise<{ message: string; user: AuthUser }> => {
    const { data } = await API.patch(`${BASE}/admin/approve/${userId}`, payload);
    return data;
  },
};