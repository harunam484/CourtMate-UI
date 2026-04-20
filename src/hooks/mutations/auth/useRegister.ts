'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { RegisterDto } from '@/types/auth';

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterDto) => authService.register(payload),
    onSuccess: (data) => toast.success(data.message),
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ?? 'Registration failed. Please try again.'
      );
    },
  });
}