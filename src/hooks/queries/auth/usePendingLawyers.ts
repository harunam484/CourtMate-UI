'use client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';

export function usePendingLawyers() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['pending-lawyers'],
    queryFn: () => authService.getPendingLawyers(),
    staleTime: 2 * 60 * 1000,
    throwOnError: false,
  });

  return { lawyers: data ?? [], isLoading, isError, refetch };
}