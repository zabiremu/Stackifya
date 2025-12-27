import apiService from './apiService';

export type QuickResponseType = 'sms' | 'email';

export interface QuickResponseItem {
  id: number;
  type: QuickResponseType;
  subject?: string;
  message: string;
  created_at: string;
  updated_at: string;
}

export const quickResponsesApi = {
  list: async (type?: QuickResponseType) => {
    const path = type ? `/quick-responses?type=${type}` : `/quick-responses`;
    return apiService.get(path);
  },
  create: async (payload: { type: QuickResponseType; subject?: string; message: string }) => {
    return apiService.post('/quick-responses', payload);
  },
};

export default quickResponsesApi;