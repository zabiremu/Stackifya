import { JobPost } from "./JobInterface";

export interface Client {
  id: number;
  company_name: string;
  include_in_roster: number;
  industry: [] | null;
  status: string;
  website: string | null;
  roles: [] | null;
  class: string | null;
  active_rolls: string;
  last_contacted: string | null;
  next_contact_date: string | null;
  notes: string | null;
  jobs?: JobPost[];
  primary_contact_area: string | null;
  primary_contact_name: string | null;
  primary_contact_title: string | null;
  primary_contact_phone: string | null;
  primary_contact_email: string | null;
  primary_contact_address: string | null;
  secondary_contact_area: string | null;
  secondary_contact_name: string | null;
  secondary_contact_title: string | null;
  secondary_contact_phone: string | null;
  secondary_contact_email: string | null;
  secondary_contact_address: string | null;
  item_type: string;
  path: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}


export interface ClientPost {
  company_name: string;
  include_in_roster: number;        // 1 or 0
  industry_list_ids?: number[] | null;
  status: string;
  website?: string | null;
  role_list_ids?: number[] | null;
  class?: string | null;
  active_rolls: string | boolean;         // as your API expects
  last_contacted?: string | null;   // ISO date string
  next_contact_date?: string | null;
  notes?: string | null;

  primary_contact_area?: string | null;
  primary_contact_name?: string | null;
  primary_contact_title?: string | null;
  primary_contact_phone?: string | null;
  primary_contact_email?: string | null;
  primary_contact_address?: string | null;

  secondary_contact_area?: string | null;
  secondary_contact_name?: string | null;
  secondary_contact_title?: string | null;
  secondary_contact_phone?: string | null;
  secondary_contact_email?: string | null;
  secondary_contact_address?: string | null;
  attached_documents?: File[] | null;

  item_type: string;
  path: string;
}