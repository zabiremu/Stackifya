// Form data types
export interface FormSection {
  title: string;
}

export interface FormField {
  id: string;
  type: "text" | "number" | "select" | "checkbox" | "radio";
  label: string;
  required?: boolean;
  options?: string[];
}

// const FORM_SECTIONS = {
//   drive_profile: 'Drive Profile',
//   builder_profile: 'Builder Profile',
//   driving_experience: 'Driving Experience',
//   employment_history: 'Employment History',
//   drivers_check: 'Drivers Check',
//   tax_code_declaration: 'Tax Code Declaration',
//   pre_employment_check: 'Pre-employment Check',
//   individual_employment_agreement: 'Individual Employment Agreement',
//   acceptance_and_signatory: 'Acceptance and Signatory',
// } as const;

// type SectionKey = keyof typeof FORM_SECTIONS;
export interface Form {
  id: number;
  title: string;
  description: string;
  sections: any[] | null | undefined;
  unique_link: string;
  created_at: string;
  updated_at: string;
  schema?: any[];
}

export interface FormSubmission {
  id: string;
  form_id: string;
  payload: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Redux state types

export interface SubmissionsResponse {
  submissions: FormSubmission[];
  next_cursor?: string | null;
  prev_cursor?: string | null;
  per_page: number;
  has_more: boolean;
}

export interface FormsState {
  forms: Form[];
  allSubmission: SubmissionsResponse;
  currentForm: Form | null;
  submissions: FormSubmission[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// Payload types
export interface CreateFormPayload {
  title: string;
  description: string;
  sections?: any;
}

export interface SubmitFormPayload {
  token: string;
  payload?: Record<string, any>; // for contract form (JSON)
  formData?: FormData; // for profile form (multipart)
}
