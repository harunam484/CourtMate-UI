'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { ApproveUserDto } from '@/types/auth';

export function useApproveUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: ApproveUserDto }) =>
      authService.approveUser(userId, payload),
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ['pending-lawyers'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? 'Action failed');
    },
  });
}