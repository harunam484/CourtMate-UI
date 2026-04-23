// src/services/templates.service.ts
import API from '@/services/axios';
import type {
  Template,
  GeneratedDocument,
  TemplateRating,
  PaginatedResponse,
  QueryTemplateParams,
  CreateTemplateDto,
  UpdateTemplateDto,
  GenerateDocumentDto,
  RateTemplateDto,
} from '@/types/template.types';

export const templatesService = {
  // Get all templates with filters
  getTemplates: async (params: QueryTemplateParams = {}): Promise<PaginatedResponse<Template>> => {
    const { data } = await API.get('/templates', { params });
    return data;
  },

  // Get single template
  getTemplate: async (id: string): Promise<Template> => {
    const { data } = await API.get(`/templates/${id}`);
    return data;
  },

  // Create template (ADMIN only)
  createTemplate: async (dto: CreateTemplateDto): Promise<Template> => {
    const { data } = await API.post('/templates', dto);
    return data;
  },

  // Update template
  updateTemplate: async (id: string, dto: UpdateTemplateDto): Promise<Template> => {
    const { data } = await API.patch(`/templates/${id}`, dto);
    return data;
  },

  // Delete template (ADMIN only)
  deleteTemplate: async (id: string): Promise<void> => {
    await API.delete(`/templates/${id}`);
  },

  // Generate document from template
  generateDocument: async (dto: GenerateDocumentDto): Promise<GeneratedDocument> => {
    const { data } = await API.post('/templates/generate', dto);
    return data;
  },

  // Get user's generated documents
  getMyDocuments: async (page: number = 1, limit: number = 20): Promise<PaginatedResponse<GeneratedDocument>> => {
    const { data } = await API.get('/templates/documents/my-documents', {
      params: { page, limit },
    });
    return data;
  },

  // Get specific document
  getDocument: async (id: string): Promise<GeneratedDocument> => {
    const { data } = await API.get(`/templates/documents/${id}`);
    return data;
  },

  // Delete document
  deleteDocument: async (id: string): Promise<void> => {
    await API.delete(`/templates/documents/${id}`);
  },

  // Rate template
  rateTemplate: async (templateId: string, dto: RateTemplateDto): Promise<TemplateRating> => {
    const { data } = await API.post(`/templates/${templateId}/rate`, dto);
    return data;
  },

  // Get template ratings
  getTemplateRatings: async (
    templateId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PaginatedResponse<TemplateRating>> => {
    const { data } = await API.get(`/templates/${templateId}/ratings`, {
      params: { page, limit },
    });
    return data;
  },
};