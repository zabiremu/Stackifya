import { Candidate } from "./CandidateInterface";
import { Client } from "./ClientInterface";

export interface JobPost {
  id?: number;
  title: string;
  description: string;
  requirements: string;
  responsibilities: string;
  job_type: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  salary_type?: string;
  is_remote: boolean;
  experience_level?: string;
  education_level?: string;
  department_id?: number | null;
  hiring_manager_id?: number | null;
  recruiter_id?: number | null;
  status: string;
  application_deadline?: string;
  posted_to_facebook: boolean;
  posted_to_trademe: boolean;
  facebook_image: File | null;
}

export interface Job {
  id?: number;
  title: string;
  description: string;
  requirements: string;
  responsibilities: string;
  job_type: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  salary_currency: string;
  salary_type?: string;
  is_remote: boolean;
  experience_level?: string;
  education_level?: string;
  department_id?: number | null;
  hiring_manager_id?: number | null;
  recruiter_id?: number | null;
  status: string;
  application_deadline?: string;
  posted_to_facebook: boolean;
  posted_to_trademe: boolean;
  facebook_image: string | null;
  candidates: Candidate[];
  clients: Client[];
}
