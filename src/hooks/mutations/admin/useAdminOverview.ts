'use client';
// ─── hooks/admin/useAdminOverview.ts ──────────────────────────────────────────
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminService } from '@/services/admin.service';
import {
  AdminUsersQuery,
  TemplatesQuery,
  BriefsQuery,
  SubscriptionsQuery,
  CreateTemplateDto,
  UpdateTemplateDto,
  ResolveDisputeDto,
} from '@/types/admin.types';

export function useAdminOverview() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => adminService.getOverviewStats(),
    staleTime: 2 * 60 * 1000,
    throwOnError: false,
  });
  return { stats: data, isLoading, isError, refetch };
}


export function useCreateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      email: string;
      firstName: string;
      lastName: string;
      phoneNumber: string;
    }) => adminService.createAdminUser(payload),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (e: any) => {
      const message = e?.response?.data?.message ?? 'Failed to create admin user';
      toast.error(message);
    },
  });
}
// ─── Users ────────────────────────────────────────────────────────────────────
export function useAdminUsers(query: AdminUsersQuery) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['admin-users', query],
    queryFn: () => adminService.getUsers(query),
    staleTime: 60 * 1000,
    throwOnError: false,
  });
  return { users: data, isLoading, isFetching, isError, refetch };
}

export function useToggleUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.toggleUserActive(id),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Action failed'),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteUser(id),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Delete failed'),
  });
}

// ─── Templates ────────────────────────────────────────────────────────────────
export function useAdminTemplates(query: TemplatesQuery) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['admin-templates', query],
    queryFn: () => adminService.getTemplates(query),
    staleTime: 2 * 60 * 1000,
    throwOnError: false,
  });
  return { templates: data, isLoading, isFetching, isError, refetch };
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTemplateDto) => adminService.createTemplate(payload),
    onSuccess: () => {
      toast.success('Template created successfully');
      qc.invalidateQueries({ queryKey: ['admin-templates'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Create failed'),
  });
}

export function useUpdateTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTemplateDto }) =>
      adminService.updateTemplate(id, payload),
    onSuccess: () => {
      toast.success('Template updated');
      qc.invalidateQueries({ queryKey: ['admin-templates'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Update failed'),
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteTemplate(id),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: ['admin-templates'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Delete failed'),
  });
}

export function useToggleTemplateActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.toggleTemplateActive(id),
    onSuccess: () => {
      toast.success('Template status updated');
      qc.invalidateQueries({ queryKey: ['admin-templates'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Action failed'),
  });
}

// ─── Briefs ───────────────────────────────────────────────────────────────────
export function useAdminBriefs(query: BriefsQuery) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['admin-briefs', query],
    queryFn: () => adminService.getBriefs(query),
    staleTime: 60 * 1000,
    throwOnError: false,
  });
  return { briefs: data, isLoading, isFetching, isError, refetch };
}

export function useAdminBriefById(id: string | null) {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-brief', id],
    queryFn: () => adminService.getBriefById(id!),
    enabled: !!id,
    throwOnError: false,
  });
  return { brief: data, isLoading };
}

// ─── Disputes ─────────────────────────────────────────────────────────────────
export function useAdminDisputes(params?: { page?: number; limit?: number; status?: string }) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['admin-disputes', params],
    queryFn: () => adminService.getDisputes(params),
    staleTime: 60 * 1000,
    throwOnError: false,
  });
  return { disputes: data, isLoading, isFetching, isError, refetch };
}

export function useResolveDispute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ResolveDisputeDto }) =>
      adminService.resolveDispute(id, payload),
    onSuccess: () => {
      toast.success('Dispute resolved successfully');
      qc.invalidateQueries({ queryKey: ['admin-disputes'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Resolution failed'),
  });
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
export function useAdminSubscriptions(query: SubscriptionsQuery) {
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['admin-subscriptions', query],
    queryFn: () => adminService.getSubscriptions(query),
    staleTime: 2 * 60 * 1000,
    throwOnError: false,
  });
  return { subscriptions: data, isLoading, isFetching, isError, refetch };
}

export function useSubscriptionStats() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-subscription-stats'],
    queryFn: () => adminService.getSubscriptionStats(),
    staleTime: 5 * 60 * 1000,
    throwOnError: false,
  });
  return { stats: data, isLoading };
}

export function useCancelSubscription() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.cancelSubscription(id),
    onSuccess: (data) => {
      toast.success(data.message);
      qc.invalidateQueries({ queryKey: ['admin-subscriptions'] });
      qc.invalidateQueries({ queryKey: ['admin-subscription-stats'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Cancel failed'),
  });
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export function useAdminAnalytics(period: '7d' | '30d' | '90d' | '1y' = '30d') {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-analytics', period],
    queryFn: () => adminService.getAnalytics(period),
    staleTime: 5 * 60 * 1000,
    throwOnError: false,
  });
  return { analytics: data, isLoading, isError, refetch };
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export function useAdminSettings() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => adminService.getSettings(),
    staleTime: 10 * 60 * 1000,
    throwOnError: false,
  });
  return { settings: data, isLoading };
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, any>) => adminService.updateSettings(payload),
    onSuccess: () => {
      toast.success('Settings saved');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Save failed'),
  });
}