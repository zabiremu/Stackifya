import apiService from './apiService';

export interface EmailCandidate {
  id: number;
  name: string;
  email: string;
  availability: string | null;
  industries: string;
  roles: string;
  areas: string;
  classes: string;
}

export interface EmailFilters {
  search?: string;
  industry_id?: number;
  role_id?: number;
  area_id?: number;
  class_id?: number;
  availability?: string;
  in_roster?: boolean;
  contractor?: boolean;
  has_email?: boolean;
  page?: number;
  per_page?: number;
}

export interface SendEmailPayload {
  emails: string[];
  subject: string;
  message: string;
}

export interface GetPortalUrlPayload {
  emails: string[];
  subject?: string;
  message?: string;
}

export interface EmailCandidatesResponse {
  candidates: EmailCandidate[];
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export const emailApi = {
  /**
   * Get filtered candidates for Email
   */
  getCandidates: async (filters?: EmailFilters) => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, String(value));
        }
      });
    }
    const query = params.toString();
    const path = query ? `/email/candidates?${query}` : '/email/candidates';
    return apiService.get(path);
  },

  /**
   * Send Email to selected addresses
   */
  send: async (payload: SendEmailPayload) => {
    return apiService.post('/email/send', payload);
  },

  /**
   * Get mailto: URL for external email client
   */
  getPortalUrl: async (payload: GetPortalUrlPayload) => {
    return apiService.post('/email/portal-url', payload);
  },
};

export default emailApi;
