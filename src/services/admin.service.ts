import API, { baseUrl } from '@/services/axios';
import {
  AdminOverviewStats,
  AdminUsersResponse,
  AdminUsersQuery,
  TemplatesResponse,
  TemplatesQuery,
  Template,
  CreateTemplateDto,
  UpdateTemplateDto,
  BriefsResponse,
  BriefsQuery,
  Brief,
  DisputesResponse,
  Dispute,
  ResolveDisputeDto,
  SubscriptionsResponse,
  SubscriptionsQuery,
  SubscriptionStats,
  AnalyticsData,
  AdminUserListItem,
} from '@/types/admin.types';

const BASE = `${baseUrl}/admin`;

export const adminService = {
  // ─── Overview ──────────────────────────────────────────────────────────────
  getOverviewStats: async (): Promise<AdminOverviewStats> => {
    const { data } = await API.get(`${BASE}/overview`);
    return data;
  },

  // ─── Users ─────────────────────────────────────────────────────────────────
  getUsers: async (query: AdminUsersQuery): Promise<AdminUsersResponse> => {
    const { data } = await API.get(`${BASE}/users`, { params: query });
    return data;
  },

 createAdminUser: async (payload: {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
}): Promise<AdminUserListItem> => {
  const { data } = await API.post(`${BASE}/users/create-admin`, payload);
  return data;
},
  getUserById: async (id: string): Promise<AdminUserListItem> => {
    const { data } = await API.get(`${BASE}/users/${id}`);
    return data;
  },

  toggleUserActive: async (id: string): Promise<{ message: string }> => {
    const { data } = await API.patch(`${BASE}/users/${id}/toggle-active`);
    return data;
  },

  deleteUser: async (id: string): Promise<{ message: string }> => {
    const { data } = await API.delete(`${BASE}/users/${id}`);
    return data;
  },

  // ─── Templates ─────────────────────────────────────────────────────────────
  getTemplates: async (query: TemplatesQuery): Promise<TemplatesResponse> => {
    const { data } = await API.get(`${BASE}/templates`, { params: query });
    return data;
  },

  getTemplateById: async (id: string): Promise<Template> => {
    const { data } = await API.get(`${BASE}/templates/${id}`);
    return data;
  },

  createTemplate: async (payload: CreateTemplateDto): Promise<Template> => {
    const { data } = await API.post(`${BASE}/templates`, payload);
    return data;
  },

  updateTemplate: async (id: string, payload: UpdateTemplateDto): Promise<Template> => {
    const { data } = await API.patch(`${BASE}/templates/${id}`, payload);
    return data;
  },

  deleteTemplate: async (id: string): Promise<{ message: string }> => {
    const { data } = await API.delete(`${BASE}/templates/${id}`);
    return data;
  },

  toggleTemplateActive: async (id: string): Promise<Template> => {
    const { data } = await API.patch(`${BASE}/templates/${id}/toggle-active`);
    return data;
  },

  // ─── Briefs ────────────────────────────────────────────────────────────────
  getBriefs: async (query: BriefsQuery): Promise<BriefsResponse> => {
    const { data } = await API.get(`${BASE}/briefs`, { params: query });
    return data;
  },

  getBriefById: async (id: string): Promise<Brief> => {
    const { data } = await API.get(`${BASE}/briefs/${id}`);
    return data;
  },

  // ─── Disputes ──────────────────────────────────────────────────────────────
  getDisputes: async (params?: { page?: number; limit?: number; status?: string }): Promise<DisputesResponse> => {
    const { data } = await API.get(`${BASE}/disputes`, { params });
    return data;
  },

  getDisputeById: async (id: string): Promise<Dispute> => {
    const { data } = await API.get(`${BASE}/disputes/${id}`);
    return data;
  },

  resolveDispute: async (id: string, payload: ResolveDisputeDto): Promise<Dispute> => {
    const { data } = await API.patch(`${BASE}/disputes/${id}/resolve`, payload);
    return data;
  },

  // ─── Subscriptions ─────────────────────────────────────────────────────────
  getSubscriptions: async (query: SubscriptionsQuery): Promise<SubscriptionsResponse> => {
    const { data } = await API.get(`${BASE}/subscriptions`, { params: query });
    return data;
  },

  getSubscriptionStats: async (): Promise<SubscriptionStats> => {
    const { data } = await API.get(`${BASE}/subscriptions/stats`);
    return data;
  },

  cancelSubscription: async (id: string): Promise<{ message: string }> => {
    const { data } = await API.patch(`${BASE}/subscriptions/${id}/cancel`);
    return data;
  },

  // ─── Analytics ─────────────────────────────────────────────────────────────
  getAnalytics: async (period: '7d' | '30d' | '90d' | '1y' = '30d'): Promise<AnalyticsData> => {
    const { data } = await API.get(`${BASE}/analytics`, { params: { period } });
    return data;
  },

  // ─── Settings ──────────────────────────────────────────────────────────────
  getSettings: async (): Promise<Record<string, any>> => {
    const { data } = await API.get(`${BASE}/settings`);
    return data;
  },

  updateSettings: async (payload: Record<string, any>): Promise<Record<string, any>> => {
    const { data } = await API.patch(`${BASE}/settings`, payload);
    return data;
  },
};