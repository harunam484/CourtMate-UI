// src/hooks/mutations/matters/useMatters.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mattersService } from '@/services/matters.service';
import { toast } from 'sonner';
import type { MatterStatus } from '@/types/template.types';

export const MATTERS_KEY = 'matters' as const;
export const MATTER_DETAIL_KEY = 'matter-detail' as const;
export const MATTER_STATS_KEY = 'matter-stats' as const;

// Get all matters
export const useMatters = (status?: MatterStatus, page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: [MATTERS_KEY, status, page, limit],
    queryFn: () => mattersService.getMatters(status, page, limit),
  });
};

// Get matter statistics
export const useMatterStats = () => {
  return useQuery({
    queryKey: [MATTER_STATS_KEY],
    queryFn: () => mattersService.getMatterStats(),
  });
};

// Get single matter
export const useMatter = (id: string) => {
  return useQuery({
    queryKey: [MATTER_DETAIL_KEY, id],
    queryFn: () => mattersService.getMatter(id),
    enabled: !!id,
  });
};

// Create matter
export const useCreateMatter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: mattersService.createMatter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MATTERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [MATTER_STATS_KEY] });
      toast.success('Matter created successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create matter');
    },
  });
};

// Update matter
export const useUpdateMatter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Parameters<typeof mattersService.updateMatter>[1] }) =>
      mattersService.updateMatter(id, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [MATTERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [MATTER_DETAIL_KEY, variables.id] });
      queryClient.invalidateQueries({ queryKey: [MATTER_STATS_KEY] });
      toast.success('Matter updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update matter');
    },
  });
};

// Delete matter
export const useDeleteMatter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: mattersService.deleteMatter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MATTERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [MATTER_STATS_KEY] });
      toast.success('Matter deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete matter');
    },
  });
};