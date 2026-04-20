'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { ResetPasswordDto } from '@/types/auth';

export function useResetPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: ResetPasswordDto) => authService.resetPassword(payload),
    onSuccess: (data) => {
      toast.success(data.message);
      router.push('/login');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message ?? 'Invalid or expired reset link');
    },
  });
}