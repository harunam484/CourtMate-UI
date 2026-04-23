'use client';
import { useQuery } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';

export function useVerifyEmail(token: string | null) {
  const { data, isLoading, isError, isSuccess } = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => authService.verifyEmail(token!),
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  });

  return { data, isLoading, isError, isSuccess };
}