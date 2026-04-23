// src/hooks/mutations/users/useLawyerApproval.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { lawyerApprovalService } from '@/services/lawyer-approval.service';
import { toast } from 'sonner';

export const PENDING_LAWYERS_KEY = 'pending-lawyers' as const;

export const usePendingLawyers = (page: number = 1, limit: number = 12) => {
  return useQuery({
    queryKey: [PENDING_LAWYERS_KEY, page, limit],
    queryFn: () => lawyerApprovalService.getPendingLawyers(page, limit),
  });
};

export const useApproveLawyer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, dto }: { userId: string; dto: Parameters<typeof lawyerApprovalService.approveLawyer>[1] }) =>
      lawyerApprovalService.approveLawyer(userId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PENDING_LAWYERS_KEY] });
      toast.success('Lawyer status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update lawyer status');
    },
  });
};