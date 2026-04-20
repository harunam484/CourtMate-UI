'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { ForgotPasswordDto } from '@/types/auth';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordDto) => authService.forgotPassword(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? 'Something went wrong');
    },
  });
}