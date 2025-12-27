// src/api/formSections.ts
import api from "./apiService";

export interface FormSection {
  id: number;
  key: string;
  label: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFormSectionDto {
  key: string;
  label: string;
}

export interface UpdateFormSectionDto {
  key?: string;
  label?: string;
}

interface ApiResponse<T> {
  section: T;
  message?: string;
}

export const formSectionsApi = {
  // Get all form sections
  getAll: async (): Promise<FormSection[]> => {
    const response = await api.get("/form-sections");
    return response as unknown as FormSection[];
  },

  // Get single form section by ID
  getById: async (id: number): Promise<FormSection> => {
    const response = await api.get(`/form-sections/${id}`);
    return response as unknown as FormSection;
  },

  // Create new form section
  create: async (data: CreateFormSectionDto): Promise<FormSection> => {
    const response = await api.post("/form-sections", data);
    return (response as unknown as ApiResponse<FormSection>).section;
  },

  // Update form section
  update: async (
    id: number,
    data: UpdateFormSectionDto
  ): Promise<FormSection> => {
    const response = await api.put(`/form-sections/${id}`, data);
    return (response as unknown as ApiResponse<FormSection>).section;
  },

  // Delete form section
  delete: async (id: number): Promise<void> => {
    await api.delete(`/form-sections/${id}`);
  },
};
