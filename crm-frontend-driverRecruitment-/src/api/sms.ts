import apiService from './apiService';

export interface SmsCandidate {
  id: number;
  name: string;
  phone: string;
  availability: string | null;
  industries: string;
  roles: string;
  areas: string;
  classes: string;
}

export interface SmsFilters {
  search?: string;
  industry_id?: number;
  role_id?: number;
  area_id?: number;
  class_id?: number;
  availability?: string;
  in_roster?: boolean;
  contractor?: boolean;
  has_phone?: boolean;
  page?: number;
  per_page?: number;
}

export interface SendSmsPayload {
  numbers: string[];
  message: string;
}

export interface GetPortalUrlPayload {
  numbers: string[];
  message?: string;
}

export interface SmsCandidatesResponse {
  candidates: SmsCandidate[];
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export const smsApi = {
  /**
   * Get filtered candidates for SMS
   */
  getCandidates: async (filters?: SmsFilters) => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const query = params.toString();
    const path = query ? `/sms/candidates?${query}` : '/sms/candidates';
    return apiService.get(path);
  },

  /**
   * Send SMS to selected numbers
   */
  send: async (payload: SendSmsPayload) => {
    return apiService.post('/sms/send', payload);
  },

  /**
   * Get portal URL for external SMS sending
   */
  getPortalUrl: async (payload: GetPortalUrlPayload) => {
    return apiService.post('/sms/portal-url', payload);
  },
};

export default smsApi;
