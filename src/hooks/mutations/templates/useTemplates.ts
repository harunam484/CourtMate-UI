// src/hooks/mutations/templates/useTemplates.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { templatesService } from '@/services/templates.service';
import { toast } from 'sonner';
import type { QueryTemplateParams } from '@/types/template.types';

export const TEMPLATES_KEY = 'templates' as const;
export const TEMPLATE_DETAIL_KEY = 'template-detail' as const;
export const MY_DOCUMENTS_KEY = 'my-documents' as const;
export const DOCUMENT_DETAIL_KEY = 'document-detail' as const;
export const TEMPLATE_RATINGS_KEY = 'template-ratings' as const;

// Get all templates
export const useTemplates = (params: QueryTemplateParams = {}) => {
  return useQuery({
    queryKey: [TEMPLATES_KEY, params],
    queryFn: () => templatesService.getTemplates(params),
  });
};

// Get single template
export const useTemplate = (id: string) => {
  return useQuery({
    queryKey: [TEMPLATE_DETAIL_KEY, id],
    queryFn: () => templatesService.getTemplate(id),
    enabled: !!id,
  });
};

// Create template (ADMIN)
export const useCreateTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: templatesService.createTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_KEY] });
      toast.success('Template created successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create template');
    },
  });
};

// Update template
export const useUpdateTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Parameters<typeof templatesService.updateTemplate>[1] }) =>
      templatesService.updateTemplate(id, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_KEY] });
      queryClient.invalidateQueries({ queryKey: [TEMPLATE_DETAIL_KEY, variables.id] });
      toast.success('Template updated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update template');
    },
  });
};

// Delete template (ADMIN)
export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: templatesService.deleteTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATES_KEY] });
      toast.success('Template deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete template');
    },
  });
};

// Generate document
export const useGenerateDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: templatesService.generateDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_DOCUMENTS_KEY] });
      toast.success('Document generated successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to generate document');
    },
  });
};

// Get user's documents
export const useMyDocuments = (page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: [MY_DOCUMENTS_KEY, page, limit],
    queryFn: () => templatesService.getMyDocuments(page, limit),
  });
};

// Get single document
export const useDocument = (id: string) => {
  return useQuery({
    queryKey: [DOCUMENT_DETAIL_KEY, id],
    queryFn: () => templatesService.getDocument(id),
    enabled: !!id,
  });
};

// Delete document
export const useDeleteDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: templatesService.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_DOCUMENTS_KEY] });
      toast.success('Document deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete document');
    },
  });
};

// Rate template
export const useRateTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, dto }: { templateId: string; dto: Parameters<typeof templatesService.rateTemplate>[1] }) =>
      templatesService.rateTemplate(templateId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [TEMPLATE_DETAIL_KEY, variables.templateId] });
      queryClient.invalidateQueries({ queryKey: [TEMPLATE_RATINGS_KEY, variables.templateId] });
      toast.success('Rating submitted successfully');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to submit rating');
    },
  });
};

// Get template ratings
export const useTemplateRatings = (templateId: string, page: number = 1, limit: number = 20) => {
  return useQuery({
    queryKey: [TEMPLATE_RATINGS_KEY, templateId, page, limit],
    queryFn: () => templatesService.getTemplateRatings(templateId, page, limit),
    enabled: !!templateId,
  });
};