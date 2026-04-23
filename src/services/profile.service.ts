// src/services/profile.service.ts
import API from '@/services/axios';

export interface Profile {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  nbaNumber?: string;
  nbaBranch?: string;
  practiceLocation?: string;
  userType: string;
  tier: string;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  nbaNumber?: string;
  nbaBranch?: string;
  practiceLocation?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const profileService = {
  getProfile: async (): Promise<Profile> => {
    const { data } = await API.get('/auth/profile');
    return data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<Profile> => {
    const { data } = await API.patch('/users/profile', payload);
    return data;
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<{ message: string }> => {
    const { data } = await API.patch('/auth/change-password', payload);
    return data;
  },
};