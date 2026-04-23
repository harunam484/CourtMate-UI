// src/services/matters.service.ts
import API from '@/services/axios';
import type {
  Matter,
  MatterStatus,
  PaginatedResponse,
  CreateMatterDto,
  UpdateMatterDto,
  MatterStats,
} from '@/types/template.types';

export const mattersService = {
  // Create new matter
  createMatter: async (dto: CreateMatterDto): Promise<Matter> => {
    const { data } = await API.post('/matters', dto);
    return data;
  },

  // Get all user matters
  getMatters: async (
    status?: MatterStatus,
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<Matter>> => {
    const { data } = await API.get('/matters', {
      params: { status, page, limit },
    });
    return data;
  },

  // Get matter statistics
  getMatterStats: async (): Promise<MatterStats> => {
    const { data } = await API.get('/matters/stats');
    return data;
  },

  // Get single matter
  getMatter: async (id: string): Promise<Matter> => {
    const { data } = await API.get(`/matters/${id}`);
    return data;
  },

  // Update matter
  updateMatter: async (id: string, dto: UpdateMatterDto): Promise<Matter> => {
    const { data } = await API.patch(`/matters/${id}`, dto);
    return data;
  },

  // Delete matter
  deleteMatter: async (id: string): Promise<void> => {
    await API.delete(`/matters/${id}`);
  },
};