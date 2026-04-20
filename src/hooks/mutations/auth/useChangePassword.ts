'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { ChangePasswordDto } from '@/types/auth';

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordDto) => authService.changePassword(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? 'Failed to change password');
    },
  });
}