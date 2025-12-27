// src/utils/driverProfileTemplate.ts

export type DriverProfileTarget = "doc" | "pdf";

export type FormSubmissionMinimal = {
  id: string | number;
  form_id?: string | number;
  created_at?: string;
  updated_at?: string;
  payload?: Record<string, unknown>;
  profile_id?: string | number;
};

type BuildOptions = {
  target: DriverProfileTarget;
  /** For DOC reliability you can pass a base64 data URL (recommended).
   *  For PDF, a regular URL is fine. If omitted, a generic path is used. */
  logoSrc?: string;
  /** Fallback base host for relative file paths in payload (images, etc.). */
  baseFileUrl?: string; // e.g. import.meta.env.VITE_PHOTO_PATH
  /** Placeholder used when candidate photo not found */
  placeholderPhoto?: string;
  /** Optional array of field keys to include in the PDF. If provided, only these fields will be rendered */
  selectedFields?: string[];
};

const DEFAULTS = {
  baseFileUrl: "https://v1.driverecruitment.co.nz/storage",
  placeholderPhoto:
    "https://via.placeholder.com/640x400.png?text=Profile+Photo",
};

const safe = (v?: unknown) =>
  (typeof v === "string" ? v : Array.isArray(v) ? v.join(", ") : v ?? "")
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const withBase = (p?: string, base = DEFAULTS.baseFileUrl) => {
  if (!p) return "";
  if (/^https?:\/\//i.test(p)) return p;
  const b = base.replace(/\/+$/, "");
  const path = String(p).replace(/^\/+/, "");
  return `${b}/${path}`;
};

const fmtDateLocal = (iso?: string) => {
  try {
    if (!iso) return "—";
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso || "—";
  }
};

const chip = (label: string, value?: string) =>
  value
    ? `<span style="display:inline-block;border:1px solid #d1d5db;background:#f3f4f6;border-radius:9999px;padding:3pt 8pt;margin:2pt 4pt 2pt 0;font-size:9pt;"><b style="color:#475569;text-transform:uppercase;letter-spacing:.2pt;">${safe(
        label
      )}:</b> ${safe(value)}</span>`
    : "";

const kvRow = (label: string, value: string) => `
  <tr>
    <td style="width:40%;color:#475569;font-weight:700;padding:6pt 10pt 6pt 0;border-top:1px dashed #e6e8ef;">${safe(
      label
    )}</td>
    <td style="padding:6pt 0;border-top:1px dashed #e6e8ef;">${
      value || "—"
    }</td>
  </tr>
`;

function buildViewModel(
  row: FormSubmissionMinimal,
  opts: Required<Pick<BuildOptions, "baseFileUrl" | "placeholderPhoto">> & { selectedFields?: string[] }
) {
  const p: Record<string, unknown> = row.payload || {};
  const selectedFields = opts.selectedFields;

  const isNil = (v: unknown) => v === undefined || v === null || v === "";
  const firstVal = (...keys: string[]): string | undefined => {
    for (const k of keys) {
      const v = p[k];
      if (!isNil(v)) return String(v);
    }
    return undefined;
  };
  const firstArr = (...keys: string[]): string[] => {
    for (const k of keys) {
      const v = p[k];
      if (Array.isArray(v) && v.length) return v.map(x => String(x));
    }
    return [];
  };
  const joinArr = (v: unknown) =>
    Array.isArray(v)
      ? (v.length ? (v as unknown[]).map(x => String(x)).join(", ") : "—")
      : (v != null && v !== "" ? String(v) : "—");
  const fileUrl = (k: string) => withBase(firstVal(k) as string, opts.baseFileUrl);

  // Helper to check if a field should be included - shows data if selected, placeholder if not
  const includeField = (fieldKey: string): boolean => {
    if (!selectedFields || selectedFields.length === 0) return true;
    return selectedFields.includes(fieldKey);
  };

  // identity - Always get values, but return placeholder if not selected
  const first_name = firstVal("first_name");
  const middle_name = firstVal("middle_name");
  const last_name = firstVal("last_name");
  const fullName = includeField("fullName") || includeField("first_name") || includeField("last_name")
    ? [first_name, middle_name, last_name].filter(Boolean).join(" ") || "—"
    : "—";

  const phone_number = includeField("phone_number") ? firstVal("phone_number") || "—" : "—";
  const email = includeField("email") ? firstVal("driver_profile_email", "email") || "—" : "—";

  const street_address = firstVal("street_address");
  const city = firstVal("city");
  const town = firstVal("town");
  const postal_code = firstVal("postal_code");
  const address = includeField("address")
    ? [street_address, city, town, postal_code].filter(Boolean).join(", ") || "—"
    : "—";

  const area_code = includeField("area_code") ? firstVal("driver_profile_area_code") || "—" : "—";
  const date_of_birth = includeField("date_of_birth") ? firstVal("driver_profile_date_of_birth") || "—" : "—";

  // domain
  const experience = includeField("experience") 
    ? firstVal("driver_years_experience", "driver_profile_experience", "experience") || "—"
    : "—";
  const own_transport = includeField("own_transport") ? firstVal("own_transport") || "—" : "—";
  const industry = includeField("industry") 
    ? firstArr("driver_industry_experience", "driver_profile_industry", "industry")
    : [];
  const license_class = includeField("license_class") 
    ? firstArr("driver_license_class", "driver_profile_license_class")
    : [];
  const gearbox = includeField("gearbox") 
    ? firstArr("driver_gearbox_experience", "driver_profile_gearbox")
    : [];
  const ppe = includeField("ppe") ? firstArr("basic_ppe", "driver_profile_ppe") : [];
  const qualifications = includeField("qualifications") 
    ? firstArr("driver_profile_qualifications", "qualifications")
    : [];

  const salary = includeField("salary") 
    ? firstVal("driver_profile_salary", "hourly_rate", "rate") || "—"
    : "—";

  // files - show placeholder image if not selected
  const candidate_image = includeField("candidate_image") 
    ? (fileUrl("candidate_image") || opts.placeholderPhoto)
    : opts.placeholderPhoto;
  const driver_license_front = includeField("driver_license_front") 
    ? fileUrl("driver_license_front") 
    : undefined;
  const driver_license_back = includeField("driver_license_back") 
    ? fileUrl("driver_license_back") 
    : undefined;

  // chips - Always show all chips, but with placeholders for unselected fields
  const chipsHtml = [
    chip("Submission ID", String(row.id)),
    chip("Profile ID", row.profile_id != null ? String(row.profile_id) : "—"),
    chip("Experience", experience !== "—" ? experience as string : "—"),
    chip("Own Transport", own_transport !== "—" ? own_transport as string : "—"),
    chip("Rate", salary !== "—" && salary ? `$${safe(String(salary))}/hr` : "—"),
    chip("Industry", joinArr(industry)),
    chip("Classes", joinArr(license_class)),
    chip("Gearbox", joinArr(gearbox)),
  ].join("");

  // tables - Always show all rows, regardless of selection
  type RowSpec =
    | { label: string; value: string | number | undefined | null; fieldKey: string }
    | { label: string; join: string[]; fieldKey: string };

  const leftSpec: RowSpec[] = [
    { label: "Full Name", value: fullName, fieldKey: "fullName" },
    { label: "Phone", value: phone_number, fieldKey: "phone_number" },
    { label: "Email", value: email, fieldKey: "email" },
    { label: "Address", value: address, fieldKey: "address" },
    { label: "Area Code", value: area_code, fieldKey: "area_code" },
    { label: "Own Transport", value: own_transport, fieldKey: "own_transport" },
    { label: "Expected Rate", value: salary !== "—" && salary ? `$${safe(String(salary))}/hr` : "—", fieldKey: "salary" },
  ];

  const rightSpec: RowSpec[] = [
    { label: "Experience (years)", value: experience, fieldKey: "experience" },
    { label: "Industry", join: industry, fieldKey: "industry" },
    { label: "Licence Classes", join: license_class, fieldKey: "license_class" },
    { label: "Gearbox", join: gearbox, fieldKey: "gearbox" },
  ];

  const renderRows = (specs: RowSpec[]) =>
    specs
      .map((s) =>
        "join" in s
          ? kvRow(s.label, safe(joinArr(s.join)))
          : kvRow(s.label, safe(isNil(s.value) ? "—" : String(s.value)))
      )
      .join("");

  const ppeQualRow = `
    <tr>
      <td style="width:40%;color:#475569;font-weight:700;padding:6pt 10pt 6pt 0;border-top:1px dashed #e6e8ef;">PPE & Qualifications</td>
      <td style="padding:6pt 0;border-top:1px dashed #e6e8ef;">
        ${
          [...ppe, ...qualifications]
            .map(
              (t) =>
                `<span style="display:inline-block;border:1px solid #d1d5db;background:#f3f4f6;border-radius:9999px;padding:3pt 8pt;margin:2pt 4pt 2pt 0;font-size:9pt;">${safe(
                  t
                )}</span>`
            )
            .join("") || "—"
        }
      </td>
    </tr>`;

  const kvLeftHtml = renderRows(leftSpec);
  const kvRightHtml = renderRows(rightSpec) + ppeQualRow;

  // Build additional fields section for ALL fields that are selected but not in main layout
  const additionalFields: Array<{ label: string; value: string }> = [];
  
  // Define fields that are already shown in the main layout (hero, chips, tables, license images)
  const mainLayoutFields = [
    'fullName', 'first_name', 'middle_name', 'last_name',
    'phone_number', 'email', 'address', 'street_address', 'city', 'town', 'postal_code',
    'area_code', 'date_of_birth', 'experience', 'salary', 'hourly_rate', 'rate',
    'own_transport', 'industry', 'license_class', 'gearbox', 'ppe', 'qualifications',
    'candidate_image', 'driver_license_front', 'driver_license_back',
    // Also exclude specific driver profile variants that map to main fields
    'driver_profile_email', 'driver_years_experience', 'driver_profile_experience',
    'driver_industry_experience', 'driver_profile_industry',
    'driver_license_class', 'driver_profile_license_class',
    'driver_gearbox_experience', 'driver_profile_gearbox',
    'driver_profile_salary', 'driver_profile_area_code', 'driver_profile_date_of_birth',
    'basic_ppe', 'driver_profile_ppe', 'driver_profile_qualifications'
  ];

  // Mapping of all possible additional fields with their labels
  const additionalFieldsMap: Record<string, { label: string; isArray?: boolean; isDocument?: boolean }> = {
    // Driver Profile fields
    'driver_competency_level': { label: 'Driver Competency Level' },
    'driver_experience': { label: 'Driver Experience', isArray: true },
    'driver_construction_experience': { label: 'Construction Experience', isArray: true },
    'driver_work_history_company_1': { label: 'Work History - Company 1' },
    'driver_work_history_company_2': { label: 'Work History - Company 2' },
    
    // Warehouse Profile fields
    'wh_years_experience': { label: 'Warehouse Years Experience' },
    'wh_competencies': { label: 'Warehouse Competencies', isArray: true },
    'wh_forklift_license': { label: 'Forklift License' },
    'wh_forklift_endorsements': { label: 'Forklift Endorsements', isArray: true },
    'wh_forklift_types': { label: 'Forklift Types', isArray: true },
    'wh_years_forklift_experience': { label: 'Years Forklift Experience' },
    'wh_competency_level': { label: 'Warehouse Competency Level' },
    
    // Health & Safety
    'iea_physically_fit': { label: 'Physically Fit' },
    'iea_max_lift': { label: 'Max Lift' },
    'iea_injury_notes': { label: 'Injury Notes' },
    
    // Traffic Management
    'tm_experience': { label: 'TM Experience', isArray: true },
    
    // Roller Operator
    'roller_name': { label: 'Roller - Name' },
    'roller_date': { label: 'Roller - Date' },
    'roller_years_on_machine': { label: 'Roller - Years on Machine' },
    'roller_competency_level': { label: 'Roller - Competency Level' },
    'roller_types': { label: 'Roller - Types', isArray: true },
    'roller_drum_types': { label: 'Roller - Drum Types', isArray: true },
    'roller_makes': { label: 'Roller - Makes', isArray: true },
    'roller_knowledge': { label: 'Roller - Knowledge', isArray: true },
    'roller_sop': { label: 'Roller - SOP', isArray: true },
    'roller_specialised': { label: 'Roller - Specialised', isArray: true },
    
    // Dump Truck
    'dump_name': { label: 'Dump Truck - Name' },
    'dump_date': { label: 'Dump Truck - Date' },
    'dump_years_on_trucks': { label: 'Dump Truck - Years on Trucks' },
    'dump_competency_level': { label: 'Dump Truck - Competency Level' },
    'dump_types': { label: 'Dump Truck - Types', isArray: true },
    'dump_sizes': { label: 'Dump Truck - Sizes', isArray: true },
    'dump_makes': { label: 'Dump Truck - Makes', isArray: true },
    'dump_knowledge': { label: 'Dump Truck - Knowledge', isArray: true },
    'dump_env': { label: 'Dump Truck - Environment', isArray: true },
    'dump_sop': { label: 'Dump Truck - SOP', isArray: true },
    'dump_site_mgmt': { label: 'Dump Truck - Site Management', isArray: true },
    
    // Digger Operator
    'digger_name': { label: 'Digger - Name' },
    'digger_date': { label: 'Digger - Date' },
    'digger_years_on_machine': { label: 'Digger - Years on Machine' },
    'digger_competency_level': { label: 'Digger - Competency Level' },
    'digger_types': { label: 'Digger - Types', isArray: true },
    'digger_size': { label: 'Digger - Size', isArray: true },
    'digger_knowledge': { label: 'Digger - Knowledge', isArray: true },
    
    // Construction
    'construction_form_name': { label: 'Construction - Name' },
    'construction_form_date': { label: 'Construction - Date' },
    'construction_years_in_trade': { label: 'Construction - Years in Trade' },
    'construction_competency_level': { label: 'Construction - Competency Level' },
    'construction_tools': { label: 'Construction - Tools', isArray: true },
    'construction_experience': { label: 'Construction - Experience', isArray: true },
    
    // Food & Hospitality - FOH
    'foh_form_name': { label: 'FOH - Name' },
    'foh_form_date': { label: 'FOH - Date' },
    'foh_years_in_trade': { label: 'FOH - Years in Trade' },
    'foh_competency_level': { label: 'FOH - Competency Level' },
    'foh_uniform': { label: 'FOH - Uniform', isArray: true },
    
    // Barista
    'barista_how_long': { label: 'Barista - How Long' },
    'barista_volume': { label: 'Barista - Volume' },
    'barista_env': { label: 'Barista - Environment' },
    'barista_coffee_art': { label: 'Barista - Coffee Art' },
    'barista_grinder': { label: 'Barista - Grinder' },
    'barista_pos': { label: 'Barista - POS' },
    
    // Bar Staff
    'bar_staff_env': { label: 'Bar Staff - Environment' },
    'bar_staff_cocktail': { label: 'Bar Staff - Cocktail' },
    'bar_staff_licensing': { label: 'Bar Staff - Licensing' },
    'bar_staff_tools': { label: 'Bar Staff - Tools', isArray: true },
    'bar_staff_pos': { label: 'Bar Staff - POS' },
    
    // Duty Manager
    'duty_manager_cert_no': { label: 'Duty Manager - Certificate Number' },
    'duty_manager_license_held_for': { label: 'Duty Manager - License Held For' },
    'duty_manager_work_history': { label: 'Duty Manager - Work History' },
    'duty_manager_licensing': { label: 'Duty Manager - Licensing' },
    
    // Restaurant
    'restaurant_work_history': { label: 'Restaurant - Work History' },
    'restaurant_silver_service': { label: 'Restaurant - Silver Service' },
    'restaurant_tables': { label: 'Restaurant - Tables' },
    'restaurant_wine_service': { label: 'Restaurant - Wine Service' },
    
    // Cafe
    'cafe_can_make_coffee': { label: 'Cafe - Can Make Coffee' },
    'cafe_roles': { label: 'Cafe - Roles' },
    'cafe_food_prep': { label: 'Cafe - Food Prep' },
    
    // Event
    'event_work_history': { label: 'Event - Work History' },
    'event_roles': { label: 'Event - Roles' },
    
    // Back of House
    'boh_competency_level': { label: 'BOH - Competency Level' },
    'boh_uniform': { label: 'BOH - Uniform', isArray: true },     
    
    // Chef
    'chef_years': { label: 'Chef - Years' },
    'chef_qualified': { label: 'Chef - Qualified' },
    'chef_work_history': { label: 'Chef - Work History' },
    'chef_styles': { label: 'Chef - Styles' },
    'chef_dietary': { label: 'Chef - Dietary' },
    'chef_uniform': { label: 'Chef - Uniform', isArray: true },
    'chef_own_knives': { label: 'Chef - Own Knives' },
    'chef_sole_charge': { label: 'Chef - Sole Charge' },
    'chef_happy_dishes': { label: 'Chef - Happy Dishes' },
    
    // Catering
    'catering_experience': { label: 'Catering - Experience' },
    'catering_food_prep': { label: 'Catering - Food Prep' },
    'catering_cooked_for_service': { label: 'Catering - Cooked for Service' },
    'catering_manage_section': { label: 'Catering - Manage Section' },
    'catering_happy_dishes': { label: 'Catering - Happy Dishes' },
    
    // Kitchen Hand
    'kh_experienced': { label: 'Kitchen Hand - Experienced' },
    'kh_work_history': { label: 'Kitchen Hand - Work History' },
    'kh_understands_role': { label: 'Kitchen Hand - Understands Role' },
    
    // Welder
    'welder_technical': { label: 'Welder - Technical Skills', isArray: true },
    'welder_safety': { label: 'Welder - Safety', isArray: true },
    'welder_soft_skills': { label: 'Welder - Soft Skills', isArray: true },
    'welder_own_transport': { label: 'Welder - Own Transport' },
    'welder_ppe': { label: 'Welder - PPE', isArray: true },
    'welder_competency': { label: 'Welder - Competency' },
    'welder_places_done': { label: 'Welder - Places Done' },
    
    // CNC Operator
    'cnc_technical': { label: 'CNC - Technical Skills', isArray: true },
    'cnc_safety': { label: 'CNC - Safety', isArray: true },
    'cnc_soft_skills': { label: 'CNC - Soft Skills', isArray: true },
    'cnc_own_transport': { label: 'CNC - Own Transport' },
    'cnc_ppe': { label: 'CNC - PPE', isArray: true },
    'cnc_competency': { label: 'CNC - Competency' },
    'cnc_places_done': { label: 'CNC - Places Done' },
    
    // Drain Layer
    'drain_core_duties': { label: 'Drain Layer - Core Duties', isArray: true },
    'drain_knowledge': { label: 'Drain Layer - Knowledge', isArray: true },
    'drain_safety': { label: 'Drain Layer - Safety', isArray: true },
    'drain_soft_skills': { label: 'Drain Layer - Soft Skills', isArray: true },
    'drain_own_transport': { label: 'Drain Layer - Own Transport' },
    'drain_ppe': { label: 'Drain Layer - PPE', isArray: true },
    'drain_competency': { label: 'Drain Layer - Competency' },
    'drain_places_done': { label: 'Drain Layer - Places Done' },
    
    // Concrete
    'concrete_name': { label: 'Concrete - Name' },
    'concrete_date': { label: 'Concrete - Date' },
    'concrete_knowledge': { label: 'Concrete - Knowledge', isArray: true },
    'concrete_finishing': { label: 'Concrete - Finishing', isArray: true },
    'concrete_prep_formwork': { label: 'Concrete - Prep Formwork', isArray: true },
    'concrete_hs': { label: 'Concrete - H&S', isArray: true },
    'concrete_quality': { label: 'Concrete - Quality', isArray: true },
    'concrete_comments': { label: 'Concrete - Comments' },
    'concrete_own_transport': { label: 'Concrete - Own Transport' },
    'concrete_ppe': { label: 'Concrete - PPE', isArray: true },
    'concrete_competency': { label: 'Concrete - Competency' },
    'concrete_places_done': { label: 'Concrete - Places Done' },
    
    // Cleaner
    'cleaner_name': { label: 'Cleaner - Name' },
    'cleaner_knowledge': { label: 'Cleaner - Knowledge', isArray: true },
    'cleaner_techniques': { label: 'Cleaner - Techniques', isArray: true },
    'cleaner_waste': { label: 'Cleaner - Waste', isArray: true },
    'cleaner_hs': { label: 'Cleaner - H&S', isArray: true },
    'cleaner_efficiency': { label: 'Cleaner - Efficiency', isArray: true },
    'cleaner_own_transport': { label: 'Cleaner - Own Transport' },
    'cleaner_ppe': { label: 'Cleaner - PPE', isArray: true },
    'cleaner_competency': { label: 'Cleaner - Competency' },
    'cleaner_places_done': { label: 'Cleaner - Places Done' },
    
    // Document fields
    'visa_upload': { label: 'Visa Document', isDocument: true },
    'candidate_cv': { label: 'CV Document', isDocument: true },
    'passport_or_birth_cert': { label: 'Passport/Birth Certificate', isDocument: true },
    'other_documents': { label: 'Other Documents', isArray: true, isDocument: true },
  };

  // Helper to extract filename from path
  const extractFileName = (path: string) => {
    if (!path) return '—';
    // Extract just the filename part after the last slash
    const parts = path.split('/');
    const filename = parts[parts.length - 1];
    // Remove the hash prefix if it exists (e.g., "aFjPWzR2S6bKMjatPrKYpfgPPF4EmEMcW3vdzmNf.jpg" -> "*.jpg")
    return filename || path;
  };

  if (selectedFields && selectedFields.length > 0) {
    // Iterate through selected fields
    selectedFields.forEach((fieldKey) => {
      // Skip if it's already in the main layout
      if (mainLayoutFields.includes(fieldKey)) return;
      
      // Check if we have a mapping for this field
      const fieldConfig = additionalFieldsMap[fieldKey];
      if (fieldConfig) {
        if (fieldConfig.isDocument) {
          // Handle document fields
          if (fieldConfig.isArray) {
            const docs = firstArr(fieldKey);
            const displayValue = docs.length > 0 
              ? docs.map(extractFileName).join(', ') 
              : '—';
            additionalFields.push({ label: fieldConfig.label, value: displayValue });
          } else {
            const doc = firstVal(fieldKey);
            const displayValue = doc ? extractFileName(doc) : '—';
            additionalFields.push({ label: fieldConfig.label, value: displayValue });
          }
        } else {
          // Handle regular fields
          const val = fieldConfig.isArray ? firstArr(fieldKey) : firstVal(fieldKey);
          const displayValue = fieldConfig.isArray ? joinArr(val) : (val || '—');
          additionalFields.push({ label: fieldConfig.label, value: String(displayValue) });
        }
      } else {
        // For any other selected field not in the map, show it with the field key as label
        const val = p[fieldKey];
        if (val !== undefined && val !== null) {
          const displayValue = Array.isArray(val) ? joinArr(val) : String(val);
          // Convert field key to readable label (e.g., 'some_field_name' -> 'Some Field Name')
          const label = fieldKey
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
          additionalFields.push({ label, value: String(displayValue) || '—' });
        }
      }
    });
  }

  return {
    rowId: String(row.id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    profileId: row.profile_id != null ? String(row.profile_id) : undefined,

    fullName,
    phone_number,
    email,
    address,
    area_code,
    date_of_birth,

    experience,
    salary,
    own_transport,
    industry,
    license_class,
    gearbox,
    ppe,
    qualifications,

    candidate_image,
    driver_license_front,
    driver_license_back,

    chipsHtml,
    kvLeftHtml,
    kvRightHtml,
    additionalFields,

    // raw payload for submission PDF
    _p: p,
  };
}

/* --------------------- Generic DOC template --------------------- */

function renderDoc(vm: ReturnType<typeof buildViewModel>, logoSrc: string) {
  const HERO_H = 200;

  const licenseSection = (() => {
    const front = vm.driver_license_front;
    const back = vm.driver_license_back;
    if (!front && !back) return "";
    const parts: string[] = [];
    parts.push('<table role="presentation" width="100%" style="padding:0 18pt 12pt;">');
    parts.push("<tr><td>");
    parts.push(
      '<div style="font-size:12pt;font-weight:800;color:#0f172a;border-bottom:2px solid #cbd5e1;padding-bottom:6pt;margin-bottom:8pt;">Driver’s Licence</div>'
    );
    if (front) {
      parts.push('<table role="presentation" width="100%" style="margin:0 0 14pt 0;">');
      parts.push(
        '<tr><td style="font-size:9pt;color:#475569;font-weight:700;text-transform:uppercase;letter-spacing:.3pt;">Front of Licence</td></tr>'
      );
      parts.push(
        `<tr><td><img src="${front}" alt="Front of Licence" width="320" height="200" style="display:block;border:1px solid #e6e8ef;border-radius:4pt;" /></td></tr>`
      );
      parts.push("</table>");
    }
    if (back) {
      parts.push('<table role="presentation" width="100%" style="margin:0;">');
      parts.push(
        '<tr><td style="font-size:9pt;color:#475569;font-weight:700;text-transform:uppercase;letter-spacing:.3pt;">Back of Licence</td></tr>'
      );
      parts.push(
        `<tr><td><img src="${back}" alt="Back of Licence" width="320" height="200" style="display:block;border:1px solid #e6e8ef;border-radius:4pt;" /></td></tr>`
      );
      parts.push("</table>");
    }
    parts.push("</td></tr></table>");
    return parts.join("");
  })();

  const additionalFieldsSection = (() => {
    if (!vm.additionalFields || vm.additionalFields.length === 0) return "";
    const parts: string[] = [];
    parts.push('<table role="presentation" width="100%" style="padding:12pt 18pt 0;">');
    parts.push("<tr><td>");
    parts.push(
      '<div style="font-size:12pt;font-weight:800;color:#0f172a;border-bottom:2px solid #cbd5e1;padding-bottom:6pt;margin-bottom:8pt;">Additional Information</div>'
    );
    parts.push('<table role="presentation" width="100%" style="border:1px solid #e6e8ef;">');
    parts.push('<tr><td style="padding:10pt;">');
    parts.push('<table role="presentation" width="100%">');
    vm.additionalFields.forEach((field) => {
      parts.push(kvRow(field.label, field.value));
    });
    parts.push('</table></td></tr></table>');
    parts.push("</td></tr></table>");
    return parts.join("");
  })();

  const chipsClean = vm.chipsHtml
    .replace(/<span /g, '<span class="chip" ')
    .replace(/style="[^"]*"/g, "");

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Driver Profile – ${safe(vm.fullName)}</title>
<style>
  @page { size: A4; margin: 0in; }
  html, body { margin:0; padding:0; }
  table { border-collapse: collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }
  td, th { vertical-align: top; padding:0; }
</style>
</head>
<body style="font-family: Arial, Helvetica, sans-serif; color:#0f172a; line-height:1.5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
  <tr><td style="padding:0;">

    <!-- HERO -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b1220;color:#e2e8f0;">
      <tr>
        <td style="padding:18pt;">
          <table role="presentation" width="100%">
            <tr>
              <td style="width:66.6%;padding-right:12pt;height:${HERO_H}px;vertical-align:top;">
                ${
                  logoSrc
                    ? `<img src="${logoSrc}" alt="Drive Logo" width="200" height="120" style="display:block;border:0;width:200px;height:120px;mso-width-source:userset;mso-height-source:userset;" />`
                    : ""
                }
                <div style="font-size:9pt;color:#cbd5e1;margin-top:6pt;">
                  <div><b style="color:#ffffff;">Candidate:</b> ${safe(vm.fullName)}</div>
                  <div><b style="color:#ffffff;">Created:</b> ${safe(fmtDateLocal(vm.createdAt))}</div>
                  <div><b style="color:#ffffff;">Updated:</b> ${safe(fmtDateLocal(vm.updatedAt))}</div>
                  <div><b style="color:#ffffff;">DOB:</b> ${safe(vm.date_of_birth) || "—"}</div>
                </div>
              </td>
              <td style="width:33.3%;text-align:right;height:${HERO_H}px;vertical-align:top;">
                <img src="${vm.candidate_image}" alt="Profile Photo" width="300" height="${HERO_H}" style="display:block;border:2px solid #ffffff;border-radius:4pt;width:300px;height:${HERO_H}px;margin-left:auto;" />
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Title -->
    <table role="presentation" width="100%" style="border-bottom:1px solid #e6e8ef;">
      <tr><td style="padding:12pt 18pt;">
        <div style="font-size:18pt;font-weight:700;color:#0f172a;">Driver Profile Summary</div>
        <div style="font-size:10pt;color:#475569;margin-top:2pt;">Generated from the React app</div>
      </td></tr>
    </table>

    <!-- Chips -->
    <table role="presentation" width="100%" style="border-bottom:1px solid #e6e8ef;">
      <tr><td style="padding:12pt 18pt;">${chipsClean}</td></tr>
    </table>

    <!-- Two columns -->
    <table role="presentation" width="100%" style="padding:12pt 18pt;">
      <tr>
        <td style="width:50%;padding-right:9pt;">
          <table role="presentation" width="100%" style="border:1px solid #e6e8ef;">
            <tr><td style="background:#f1f4ff;color:#334155;font-weight:700;text-transform:uppercase;font-size:8.5pt;letter-spacing:.3pt;padding:8pt 10pt;border-bottom:1px solid #e3e7ff;">Quick Details</td></tr>
            <tr><td style="padding:10pt;"><table role="presentation" width="100%">${vm.kvLeftHtml}</table></td></tr>
          </table>
        </td>
        <td style="width:50%;padding-left:9pt;">
          <table role="presentation" width="100%" style="border:1px solid #e6e8ef;">
            <tr><td style="background:#f1f4ff;color:#334155;font-weight:700;text-transform:uppercase;font-size:8.5pt;letter-spacing:.3pt;padding:8pt 10pt;border-bottom:1px solid #e3e7ff;">Operator’s Profile</td></tr>
            <tr><td style="padding:10pt;"><table role="presentation" width="100%">${vm.kvRightHtml}</table></td></tr>
          </table>
        </td>
      </tr>
    </table>

    ${licenseSection}

    ${additionalFieldsSection}

  </td></tr>
</table>
</body>
</html>
`.trim();
}

/* --------------------- Generic PDF template --------------------- */

function renderPdf(vm: ReturnType<typeof buildViewModel>, logoSrc: string) {
  const chipsClean = vm.chipsHtml
    .replace(/<span /g, '<span class="chip" ')
    .replace(/style="[^"]*"/g, "");

  const additionalFieldsHtml = (() => {
    if (!vm.additionalFields || vm.additionalFields.length === 0) return "";
    const rows = vm.additionalFields
      .map(
        (field) => `
      <tr>
        <td style="width:40%;font-weight:700;color:#475569;padding:10px 0;border-top:1px dashed #e6e8ef;">
          ${safe(field.label)}
        </td>
        <td style="padding:10px 0;border-top:1px dashed #e6e8ef;">
          ${safe(field.value)}
        </td>
      </tr>`
      )
      .join("");
    return `
    <div class="license" style="padding-top:var(--s6);">
      <h3>Additional Information</h3>
      <div class="card">
        <div class="card-bd">
          <table class="kv">${rows}</table>
        </div>
      </div>
    </div>`;
  })();

  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Driver Profile – ${safe(vm.fullName)}</title>
<style>
  :root{
    --bg:#f6f8fb; --ink:#0f172a; --muted:#475569; --line:#e6e8ef; --brand:#000; --panel:#fff;
    --s1:4px; --s2:8px; --s3:12px; --s4:16px; --s5:20px; --s6:24px; --s7:28px; --s8:32px;
    --r1:6px; --r2:8px;
    --fs12:12px; --fs13:13px; --fs14:14px; --fs16:16px; --fs18:18px;
  }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin:0; padding:0; }
  body { font-family: Arial, Helvetica, sans-serif; color:var(--ink); line-height:1.6; background:var(--bg); }
  .page { width:100%; max-width:960px; margin:0 auto; background:var(--panel); box-shadow:0 4px 14px rgba(16,24,40,.08); }
  .hero { background:var(--brand); color:#e2e8f0; padding:var(--s6); display:grid; grid-template-columns:1fr 280px; align-items:flex-start; gap:var(--s6); min-height:170px; }
  .logo { width:200px; height:auto; display:block; }
  .photo { width:280px; height:170px; object-fit:cover; background:#111; border:3px solid #fff; border-radius:6px; box-shadow:0 6px 14px rgba(0,0,0,.25); }
  .summary { padding:var(--s5) var(--s6) var(--s2); display:flex; flex-wrap:wrap; gap:var(--s2); }
  .chip { display:inline-flex; align-items:center; gap:var(--s2); border:1px solid var(--line); background:#f9fafb; color:var(--ink); border-radius:999px; padding:6px 12px; font-size:var(--fs12); }
  .content { display:grid; grid-template-columns: 1fr 1.6fr; gap:var(--s6); padding:var(--s6); }
  .card { background:var(--panel); border:1px solid var(--line); border-radius:var(--r2); overflow:hidden; }
  .card-hd { background:#CBCEDD; color:#334155; font-weight:700; text-transform:uppercase; padding:10px 12px; border-bottom:1px solid #e3e7ff; font-size:11px; letter-spacing:.04em; }
  .card-bd { padding:var(--s4) var(--s5); }
  .kv { width:100%; border-collapse:collapse; font-size:var(--fs14); }
  .kv tr + tr td { border-top:1px dashed var(--line); }
  .kv td { padding:10px 0; vertical-align:top; }
  .kv td:first-child { width:40%; font-weight:700; color:var(--muted); padding-right:var(--s4); }
  .license { padding:0 var(--s6) var(--s6); }
  .license h3 { margin:0 0 var(--s3); padding-bottom:6px; font-size:var(--fs18); font-weight:800; color:var(--ink); border-bottom:2px solid #cbd5e1; }
  .license-grid { display:flex; flex-wrap:wrap; gap:var(--s6); }
  .license-item { width:320px; }
  .license-cap { font-size:var(--fs13); color:#475569; font-weight:700; text-transform:uppercase; letter-spacing:.03em; margin:0 0 var(--s2) 2px; }
  .license-img { width:320px; height:auto; display:block; border:1px solid var(--line); border-radius:var(--r2); box-shadow:0 6px 16px rgba(2,6,23,.08); }
</style>
</head>
<body>
  <div class="page">
    <div class="hero">
      <div>
        <img class="logo" src="${logoSrc}" alt="Drive Logo" />
      </div>
      <div><img class="photo" src="${vm.candidate_image}" alt="Profile Photo" /></div>
    </div>

    <div class="summary">${chipsClean}</div>

    <div class="content">
      <div class="card">
        <div class="card-hd">Quick Details</div>
        <div class="card-bd">
          <table class="kv">
            ${vm.kvLeftHtml.replace(/style="[^"]*"/g, "")}
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-hd">Operator’s Profile</div>
        <div class="card-bd">
          <table class="kv">
            ${vm.kvRightHtml.replace(/style="[^"]*"/g, "")}
          </table>
        </div>
      </div>
    </div>

    ${(() => {
      const front = vm.driver_license_front;
      const back = vm.driver_license_back;
      if (!front && !back) return "";
      const parts: string[] = [];
      parts.push('<div class="license">');
      parts.push("<h3>Driver’s Licence</h3>");
      parts.push('<div class="license-grid">');
      if (front) {
        parts.push(
          '<figure class="license-item"><div class="license-cap">Front of Licence</div>' +
            `<img class="license-img" src="${front}" alt="Front of Licence" width="320" height="200" />` +
          "</figure>"
        );
      }
      if (back) {
        parts.push(
          '<figure class="license-item"><div class="license-cap">Back of Licence</div>' +
            `<img class="license-img" src="${back}" alt="Back of Licence" width="320" height="200" />` +
          "</figure>"
        );
      }
      parts.push("</div></div>");
      return parts.join("");
    })()}
    
    ${additionalFieldsHtml}
  </div>
</body>
</html>
`.trim();
}

/* --------------------- Class-5 style Submission PDF --------------------- */

type Payload = Record<string, unknown>;
const getPayload = (vm: ReturnType<typeof buildViewModel>): Payload =>
  ((vm as { _p?: Payload })._p) || {};

function deriveWorkType(vm: ReturnType<typeof buildViewModel>) {
  const p = getPayload(vm);
  const explicit = String(p.work_type ?? p.primary_role ?? "").trim();
  if (explicit) return explicit;

  const classes = (vm.license_class || []).map((x) => String(x));
  const has = (s: string) => classes.some((c) => c.toLowerCase().includes(s.toLowerCase()));

  if (has("class 5")) return "Driving-Class 5";
  if (has("class 4")) return "Driving-Class 4";
  if (has("class 2") || has("class 1")) return "Driving-Class 1–2";
  if (classes.length) return `Driving – ${classes.join(", ")}`;
  return (vm.industry && vm.industry[0]) || "Driving";
}

function collectCompetencies(vm: ReturnType<typeof buildViewModel>) {
  const p = getPayload(vm);
  const pickArr = (k: string) => {
    const v = p[k as keyof Payload];
    return Array.isArray(v) ? v.map((x) => String(x)) : [] as string[];
  };
  const bullets: string[] = [];

  bullets.push(...pickArr("driver_industry_experience"));
  bullets.push(...pickArr("driver_experience"));
  bullets.push(...pickArr("driver_construction_experience"));

  bullets.push(...(vm.license_class || []));
  bullets.push(...(vm.gearbox || []));

  bullets.push(...pickArr("wh_competencies"));
  bullets.push(...pickArr("wh_forklift_endorsements"));
  if (String(p.wh_forklift_license || "").toLowerCase() === "yes") {
    bullets.push("Forklift license");
  }
  bullets.push(...pickArr("tm_experience"));

  if ((p.roller_name || pickArr("roller_types").length) && !bullets.some(b => /wheels.*rollers/i.test(b)))
    bullets.push("Wheels tracks Rollers");

  const seen = new Set<string>();
  return bullets
    .map((s) => String(s).trim())
    .filter(Boolean)
    .filter((s) => {
      const key = s.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function buildExperienceParagraph(vm: ReturnType<typeof buildViewModel>) {
  const p = getPayload(vm);
  const years = vm.experience ? `${safe(String(vm.experience))} years` : "the last few years";
  const companies = [p["driver_work_history_company_1"], p["driver_work_history_company_2"]]
    .map((x: unknown) => (x != null && x !== "" ? String(x) : ""))
    .filter(Boolean);

  if (p.experience_paragraph) return safe(String(p.experience_paragraph));

  if (companies.length) {
    return `Over ${years} ${safe(vm.fullName)} worked for ${safe(
      companies.join(" and ")
    )} transporting logs safely on truck and trailer units from forests to ports.`;
  }
  if (vm.industry?.length) {
    return `Over ${years}, ${safe(vm.fullName)} gained experience across ${safe(
      vm.industry.join(", ")
    )}.`;
  }
  return "";
}

function renderSubmissionPdf(
  vm: ReturnType<typeof buildViewModel>,
  logoSrc: string
) {
  const workType = deriveWorkType(vm);
  const p = getPayload(vm);
  const briefSummary =
    String((p["brief_summary"] ?? p["short_bio"] ?? "")).trim() ||
    "Reliable, punctual and keen to work. I’m always willing to learn, upskill, and work as a team. I take pride in my work.";
  const experienceParagraph = buildExperienceParagraph(vm);
  const competencies = collectCompetencies(vm);

  const licFront = vm.driver_license_front;
  const licBack = vm.driver_license_back;

  const licensePage = (() => {
    if (!licFront && !licBack) return "";
    const parts: string[] = [];
    parts.push('<div class="p2">');
    parts.push('');
    parts.push('<div class="lic-grid">');
    if (licFront) {
      parts.push(
        '<div class="driver-licence-section">' +
          `<img class="lic-img" src="${licFront}" alt="Front of License" />` +
        "</div>"
      );
    }
    if (licBack) {
      parts.push(
        '<div class="driver-licence-section">' +
          `<div class="p2-note"> <i> If you have any questions, please feel free to contact me directly. </i></div>`+ 
          `<img class="lic-img" src="${licBack}" alt="Back of License" />` +
        "</div>"
      );
    }
    parts.push("</div></div>");
    return parts.join("");
  })();

  const additionalFieldsSection = (() => {
    if (!vm.additionalFields || vm.additionalFields.length === 0) return "";
    const parts: string[] = [];
    parts.push('<div class="p2" style="padding-top:24px;">');
    parts.push('<h3 style="font-size:24px;font-weight:700;color:#5b5b5d;margin:0 0 12px;padding-bottom:6px;border-bottom:2px solid #cbd5e1;">Additional Information</h3>');
    parts.push('<div style="background:#cbcedd;border:1px solid #e5e7eb;border-radius:6px;padding:14px;border-bottom:2px solid #f59e0b;">');
    parts.push('<table style="width:100%;border-collapse:collapse;">');
    vm.additionalFields.forEach((field, index) => {
      parts.push(`
        <tr>
          <td style="width:40%;color:#111827;font-weight:700;font-size:14px;padding:10px 12px 10px 0;${index === 0 ? '' : 'border-top:1px dashed #e5e7eb;'}">
            ${safe(field.label)}
          </td>
          <td style="color:#111827;font-weight:400;font-size:14px;padding:10px 0;${index === 0 ? '' : 'border-top:1px dashed #e5e7eb;'}">
            ${safe(field.value)}
          </td>
        </tr>`);
    });
    parts.push('</table></div></div>');
    return parts.join("");
  })();

  
  const introSection = (() => {
    const p2 = getPayload(vm);
    const txt = p2["intro_text"]
      ? safe(String(p2["intro_text"]))
      : `${safe(vm.fullName)} signed up with DRIVE on ${safe(
          fmtDateLocal(vm.createdAt)
        )} after meeting our application requirements. ${
          vm.experience ? `With ${safe(String(vm.experience))}+ years’ experience,` : "They"
        } are eager to continue using their skills and welcome new challenges while looking for ongoing work to keep developing.`;
    const parts: string[] = [];
    parts.push('<div class="section">');
    parts.push('<div class="section-hd_1">Introduction & Background</div>');
    parts.push(`<div class="section-bd_1">${txt}</div>`);
    parts.push("</div>");
    return parts.join("");
  })();

  const operatorsProfileLeft = (() => {
    const parts: string[] = [];
    parts.push('<div>');
    parts.push('<div class="card">');
    parts.push('<div class="card-hd">Operators Profile</div>');
    parts.push('<div class="card-bd">');
    parts.push('<div class="accent-bar"></div>');
    parts.push(`<div class="k-row"><span class="k-label">Name: </span><span class="k-value">${safe(vm.fullName)}</span></div>`);
    parts.push('<div class="k-row"><span class="k-label_1 p3">Work Type: </span><br />' +
               `<span class="k-value_1">${safe(workType)}</span></div>`);
    parts.push('<div class="k-row"><span class="k-label_1 p3">Brief summary of operator:</span></div>');
    parts.push(`<div class="k-row k-value_1">${safe(briefSummary)}</div>`);
    parts.push("</div>");
    parts.push("</div>");
    parts.push(`${introSection}`);
    parts.push("</div>");
    return parts.join("");
  })();

  

  const relevantExperienceRight = (() => {
    const parts: string[] = [];
    parts.push('<div class="section">');
    parts.push('<div class="section-hd">Relevant work experience</div>');
    parts.push('<div class="section-bd">');
    if (experienceParagraph) parts.push(`<p>${experienceParagraph}</p>`);
    if (competencies.length) {
      parts.push('<ul class="ul">');
      for (const c of competencies) parts.push(`<li>${safe(c)}</li>`);
      parts.push("</ul>");
    }
    parts.push(
      '<p style="margin-top:10px;color:#374151;">' +
        "<i>Given the above, DRIVE has no reason to doubt their experience and their ability to fulfil the duties and responsibilities associated with this or any other assignments. We therefore have no hesitation in recommending them to our clients.</i>" +
      "</p>"
    );
    parts.push("</div></div>");
    return parts.join("");
  })();



  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Operators Profile – ${safe(vm.fullName)}</title>
 <style>
      @page {
        size: A4;
        margin: 0;
      }
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      html,
      body {
        margin: 0;
        padding: 0;
        font-family: Arial, Helvetica, sans-serif;
      }

      .page {
        width: 100%;
        background: #fff;
      }

      .hero {
        background: #000;
        color: #fff;
        padding: 58px 48px 10px 48px;
        display: grid;
        grid-template-columns: 1fr 280px;
        gap: 24px;
        align-items: flex-start;
      }
      .logo {
        width: 400px;
        height: auto;
        display: block;
      }
      .meta {
        margin-top: 10px;
        color: #cbd5e1;
        font-size: 12px;
      }
      .meta div {
        margin: 2px 0;
      }
      .meta b {
        color: #fff;
      }
      .photo {
        width: 220px;
        margin-left: auto;
      }

      .body {
        padding: 0px 0px 10px 34px;
        display: grid;
        grid-template-columns: 1.1fr 1.2fr;
      }

      .card {
        background: #cbcedd;
        border-radius: 6px;
        overflow: hidden;
        padding: 0 10px;
        border-bottom: 2px solid #f59e0b;
        height: 300px;
      }
      .card-hd {
        background: #cbcedd;
        color: #111827;
        font-weight: 700;
        padding: 12px 14px 12px 14px;
        border-bottom: 4px solid #f59e0b;
        font-size: 24px;
        color: #5b5b5d;
      }
      .card-bd {
        padding: 14px;
      }
      .k-row {
        margin: 8px 0;
      }
      .k-label {
        color: #111827;
        font-weight: 700;
        font-size: 24px;
      }
      .k-label_1,
      .k-label_2 {
        color: #111827;
        font-weight: 700;
        font-size: 14px;
      }
      .k-value {
        color: #111827;
        font-weight: 700;
        font-size: 24px;
      }
      .k-value_1 {
        color: #111827;
        font-weight: 400;
        font-size: 14px;
      }
      .k-label_2 {
        color: #111827;
        font-weight: 700;
        font-size: 14px;
      }

      .section {
        background: #fff;
        border-radius: 6px;
        overflow: hidden;
      }
      .section-hd {
        color: #111827;
        font-weight: 700;
        padding: 12px 14px 12px 14px;
        font-size: 24px;
        color: #5b5b5d;
      }
      .section-hd_1 {
        color: #111827;
        font-weight: 700;
        padding: 12px 14px 12px 0px;
        font-size: 24px;
        color: #5b5b5d;
      }
      .section-bd {
        padding: 14px;
        color: #111827;
        font-size: 13px;
        line-height: 1.5;
      }
      .section-bd_1 {
        color: #111827;
        font-size: 13px;
        line-height: 1.5;
      }
      .ul {
        padding-left: 18px;
        margin: 10px 0 0;
      }
      .ul li {
        margin: 4px 0;
        font-weight: 700;
      }

      .intro {
        margin: 18px 34px;
        padding-top: 6px;
        border-top: 1px solid #e5e7eb;
      }
      .intro-hd {
        color: #374151;
        font-weight: 800;
        font-size: 18px;
        margin: 12px 0 8px;
      }
      .intro-txt {
        color: #111827;
        font-size: 13px;
        line-height: 1.6;
      }

      .p2 {
        padding: 24px 34px 34px;
      }
      .p3 {
        padding: 44px 0 !important;
      }
      .p2-note {
        color: #374151;
        font-size: 13px;
        margin-bottom: 14px;
      }
      .lic-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .lic-fig {
        text-align: left;
      }
      .lic-cap {
        font-size: 12px;
        font-weight: 700;
        color: #111827;
        margin: 6px 0;
        text-transform: uppercase;
      }
      .lic-img {
        width: 320px;
        height: auto;
        border: 1px solid #e5e7eb;
        border-radius: 4px;
        display: inline-block;
      }
      .driver-licence-section {
       width: 100%;
      }
      .driver-licence-section img{
       width: 350px;
      }
    </style>
</head>
<body>
  <div class="page">

    <div class="hero">
      <div>
        <img class="logo" src="${logoSrc}" alt="Drive Logo" />
      </div>
      <img class="photo" src="${vm.candidate_image}" alt="Profile Photo" />
    </div>

    <div class="body">
      ${operatorsProfileLeft}
      
      ${relevantExperienceRight}
    </div>

   

    ${licensePage}
    
    ${additionalFieldsSection}
  </div>
</body>
</html>
`.trim();
}

/* --------------------- Public API --------------------- */

export function buildDriverProfileHTML(
  row: FormSubmissionMinimal,
  options: BuildOptions
) {
  const baseFileUrl = options.baseFileUrl || DEFAULTS.baseFileUrl;
  const placeholderPhoto =
    options.placeholderPhoto || DEFAULTS.placeholderPhoto;
  const vm = buildViewModel(row, { 
    baseFileUrl, 
    placeholderPhoto,
    selectedFields: options.selectedFields 
  });

  const logoSrc = options.logoSrc || "/images/logo/driver-logo.png";

  return options.target === "doc" ? renderDoc(vm, logoSrc) : renderPdf(vm, logoSrc);
}

export function buildSubmissionProfileHTML(
  row: FormSubmissionMinimal,
  options: BuildOptions
) {
  const baseFileUrl = options.baseFileUrl || DEFAULTS.baseFileUrl;
  const placeholderPhoto =
    options.placeholderPhoto || DEFAULTS.placeholderPhoto;
  const vm = buildViewModel(row, { 
    baseFileUrl, 
    placeholderPhoto,
    selectedFields: options.selectedFields 
  });
  const logoSrc = options.logoSrc || "/images/logo/driver-logo.png";

  // when target === "doc", reuse DOC; otherwise render the special Class-5 style PDF
  return options.target === "doc" ? renderDoc(vm, logoSrc) : renderSubmissionPdf(vm, logoSrc);
}
