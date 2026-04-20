'use client';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/authStore';
import { LoginDto } from '@/types/auth';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginDto) => authService.login(payload),
    onSuccess: async (data) => {
      await setAuth(data.user as any, { 
        accessToken: data.accessToken, 
        refreshToken: '' 
      });
      toast.success('Welcome back!');
      router.push('/dashboard');
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ?? 'Invalid email or password'
      );
    },
  });
}