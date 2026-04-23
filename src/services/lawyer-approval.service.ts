// src/services/lawyer-approval.service.ts
import API from '@/services/axios';

export interface PendingLawyer {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  nbaNumber?: string;
  nbaBranch?: string;
  practiceLocation?: string;
  approvalStatus: string;
  userType: string;
  createdAt: string;
}

export interface PendingLawyersResponse {
  data: PendingLawyer[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ApproveLawyerDto {
  approvalStatus: 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
}

export const lawyerApprovalService = {
  getPendingLawyers: async (page: number = 1, limit: number = 12): Promise<PendingLawyersResponse> => {
    const { data } = await API.get('/auth/admin/pending-lawyers', {
      params: { page, limit },
    });
    return data;
  },

  approveLawyer: async (userId: string, dto: ApproveLawyerDto): Promise<PendingLawyer> => {
    const { data } = await API.patch(`/auth/admin/approve/${userId}`, dto);
    return data;
  },
};