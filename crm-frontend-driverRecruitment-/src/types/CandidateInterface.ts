import { Job } from "./JobInterface";

export interface CandidatePost {
  name: string;
  include_in_roster: string; // <-- changed from boolean to string
  availability: string;
  phone: string;
  email: string | null;
  last_contact: string | null;
  industry: string | null;
  hourly_rate: string | null;
  independent_contractor: boolean;
  opted_out_kiwisaver: boolean;
  moj: boolean;
  drug_screening: boolean;
  notes: string | null;
  current_placement: string | null;
  item_type: string | null;
  path: string | null;
  industry_list_ids: number[] | null;
  role_list_ids: number[] | null;
  area_list_ids: number[] | null;
  class_list_ids: number[] | null;
  candidate_image: File | null;
  drivers_license: File | null;
  attached_document: File | null;
}

export interface Candidate {
  [x: string]: any;
  id: number;
  name: string;
  email: string;
  phone: string;
  include_in_roster: string; // <-- changed from boolean to string
  availability: string | null;
  last_contact: string | null;
  hourly_rate: number | null;
  independent_contractor: boolean;
  opted_out_kiwisaver: boolean;
  moj: boolean;
  drug_screening: boolean;
  notes: string | null;
  current_placement: string | null;
  item_type: string | null;
  path: string | null;
  candidate_image: string | null;
  drivers_license: string | null;
  drivers_license_back: string | null;
  attached_document?: string | null;
  eligibility_to_work_evidence?: Array<{
    path: string;
    original_name: string;
    mime_type: string;
    size: number;
  }>;

  // Relationships
  roles: CandidateRole[];
  classes: CandidateClass[];
  areas: CandidateArea[];
  industry: CandidateIndustry[]; // <-- matches API screenshot
  documents?: CandidateDocument[];
  jobs?: Job[];
  // System fields
  status?: string | null;
  available_from?: string | null;
  created_at: string;
  updated_at: string;
  // Optional: for form reuse
  industry_list_ids?: number[];
  role_list_ids?: number[];
  area_list_ids?: number[];
  class_list_ids?: number[];
}

export interface CandidateDocument {
  id: number;
  candidate_id: number;
  file_path: string;
  original_name: string;
  file_type: string;
  file_size: number;
  document_type: DocumentType;
  description: string | null;
  url: string;
  created_at: string;
  updated_at: string;
}

// Relationship types
export interface CandidateIndustry {
  id: number;
  name: string;
}

export interface CandidateRole {
  id: number;
  name: string;
}

export interface CandidateClass {
  id: number;
  name: string;
}

export interface CandidateArea {
  id: number;
  name: string;
}

// For create/update payloads (optional)
export interface CandidatePayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  status?: string | null;
  notes?: string | null;
  available_from?: string | null;
  include_in_roster?: string; // <-- string now
  availability?: string | null;
  last_contact?: string | null;
  industry?: string | null;
  hourly_rate?: number | null;
  independent_contractor?: boolean;
  opted_out_kiwisaver?: boolean;
  moj?: boolean;
  drug_screening?: boolean;
  current_placement?: string | null;
  drivers_license_back:  string | null;
  item_type?: string | null;
  path?: string | null;
  industry_list_ids?: number[];
  role_list_ids?: number[];
  area_list_ids?: number[];
  class_list_ids?: number[];
}
