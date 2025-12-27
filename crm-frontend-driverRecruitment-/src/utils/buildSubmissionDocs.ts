// src/utils/buildSubmissionDocs.ts
// Full utilities to build Word-friendly (.doc) and Print/PDF HTML for a submission

export type Target = "pdf" | "doc";

export interface FormSubmission {
  id?: string | number;
  form_id?: string | number;
  created_at?: string | number | Date;
  updated_at?: string | number | Date;
  payload?: any;
}

/** ---------- Shared helpers ---------- */
function formatLongDate(d?: string | number | Date) {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
function escapeHtml(v: any): string {
  const s = String(v ?? "");
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
function safeObj<T = any>(v: any): T {
  return v && typeof v === "object" ? (v as T) : ({} as T);
}
function toArray(val: any): string[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean).map(String);
  if (typeof val === "string") {
    const parts = val
      .split(/[,|]/)
      .map((x) => x.trim())
      .filter(Boolean);
    return parts.length ? parts : [val];
  }
  return [];
}
function normalizeList(input: any): string[] {
  if (Array.isArray(input))
    return input
      .filter(Boolean)
      .map((x) => String(x).trim())
      .filter(Boolean);
  if (typeof input === "string")
    return input
      .split(/\r?\n+|,\s*/g)
      .map((s) => s.trim())
      .filter(Boolean);
  return [];
}
const chips = (arrOrStr: any) => {
  const items = normalizeList(arrOrStr);
  if (!items.length) return `<div class="subtle">—</div>`;
  return `<div class="chips-inline">${items
    .map((t) => `<span class="chip">${escapeHtml(t)}</span>`)
    .join("")}</div>`;
};

function fileUrl(p?: string): string {
  if (!p) return "";
  const clean = String(p).replace(/^\/+/, "");
  const rel = clean.startsWith("storage/") ? clean : `storage/${clean}`;
  return new URL(`/${rel}`, window.location.origin).toString();
}

function attachmentLinks(arrOrStr: any): string {
  const items = normalizeList(arrOrStr);
  if (!items.length) return `<div class="subtle">—</div>`;
  return `<div class="chips-inline">${items
    .map((t) => {
      const href = fileUrl(t);
      const label = String(t).split("/").pop() || String(t);
      return `<a class="chip" href="${escapeHtml(href)}" target="_blank" rel="noopener" style="text-decoration:none">${escapeHtml(label)}</a>`;
    })
    .join("")}</div>`;
}

/** ---------- Extract & normalize all fields once ---------- */
function extractFields(row: FormSubmission) {
  const payload: any = row?.payload || {};

  // driver_profile
  const dr = payload.driver_profile || {};
  const photos = dr.photos || {};
  const fullName =
    [dr.first_name, dr.middle_name, dr.last_name].filter(Boolean).join(" ") || "";
  const address =
    [dr.street_address, dr.city, dr.town, dr.postal_code].filter(Boolean).join(", ") ||
    "";
  const prevAddr = dr.previous_address
    ? [
      dr.previous_address.street_address,
      dr.previous_address.city,
      dr.previous_address.town,
      dr.previous_address.postal_code,
    ]
      .filter(Boolean)
      .join(", ")
    : "";

  // NEW: previous names (check several common keys)
  const previous_names =
    dr.previous_names ||
    payload.previous_names ||
    dr.other_previous_names ||
    payload.other_previous_names ||
    "";

  const mobile = dr.phone_number || payload.mobile || "";
  const email = dr.email || payload.email || "";
  const dob = dr.date_of_birth || payload.date_of_birth || "";

  const ecName = dr.emergency_contact?.name || "";
  const ecRel = dr.emergency_contact?.relationship || "";
  const ecPhone = dr.emergency_contact?.phone || "";

  const rightToWork = dr.citizenship_status || "";
  const gender = dr.gender || payload.gender || "";
  const pob = dr.place_of_birth || "";
  const ird = dr.ird_number || "";
  const taxCode = dr.tax_code || "";
  const bankAcc = dr.bank_account_number || "";
  const otherSpecificDetails = dr.otherSpecificDetails || "-";
  const kiwi_continue = dr.kiwi_continue || "-";
  const kiwi_enrolled = dr.kiwi_enrolled || "-";

  const applyingRole = (() => {
    const roles = toArray(payload.role || dr.roles);
    if (roles.length === 0 && typeof payload.role === "string") return payload.role;
    return roles.length ? roles.join(", ") : "";
  })();

  // drive_applicants (builder_profile)
  const bp = safeObj(payload.drive_applicants);
  const accDrivingExperience = bp.builder_profile_driving_experience || "";
  const accBackingTrucksTrailers = bp.builder_profile_backing_trucks_trailers || "";
  const accCriminalConvictions = safeObj(bp.criminal_convictions);
  const accRelatedClaims = bp.acc_related_claims || "";
  const accClaimsExplanation = bp.acc_claims_explanation || "";
  const wearGlassCondition = bp.wear_glass?.condition || "";
  const wearGlassExplain = bp.wear_glass?.explain || "";
  const medicalConditionCond = bp.medical_condition?.condition || "";
  const medicalConditionExp = bp.medical_condition?.explain || "";
  const medicationCond = bp.medication?.condition || "";
  const medicationExp = bp.medication?.explain || "";
  const vehicleAccidentsCond = bp.vehicle_accidents?.condition || "";
  const vehicleAccidentsExp = bp.vehicle_accidents?.explain || "";

  // driving_experience
  const de = safeObj(payload.driving_experience);
  const experience_length = de.experience_length || "";
  const vehicle_types = toArray(de.vehicle_types);
  const gearbox_types = toArray(de.gearbox_types);
  const work_experience = de.work_experience || "";
  const metro_linehaul = de.metro_linehaul || "";

  // employment_history
  const eh = safeObj(payload.employment_history);
  const company_1: any = {
    name: eh.company_1?.name || "",
    title: eh.company_1?.title || "",
    duties: eh.company_1?.duties || "",
    reason_for_leaving: eh.company_1?.reason_for_leaving || "",
    dates: eh.company_1?.dates || "",
  };
  const references = Array.isArray(eh.references) ? eh.references : [];
  const ref0 = safeObj(references[0]);
  const ref1 = safeObj(references[1]);

  // individual_employment_agreement
  const iea = safeObj(payload.independent_contractor);
  const iea_recruitment_date = iea.recruitment_date || "";
  const iea_signature_image = iea.signature_image || "";
  const iea_print_name = iea.print_name || "";

  // driver_check
  const dc = safeObj(payload.driver_check);
  const consent_period = dc.consent_period || "";
  const holder_name = dc.holder_name || "";
  const licence_number = dc.licence_number || "";
  const licence_version = dc.licence_version || "";
  const signature_image = dc.signature_image || "";
  const dc_dates = dc.dc_dates || "";

  // tax_code_declaration
  const tcd = safeObj(payload.tax_code_declaration);
  const tcd_first_name = tcd.first_name || "";
  const tcd_last_name = tcd.last_name || "";
  const tcd_ird_number = tcd.ird_number || "";
  const tcd_tax_code = tcd.tax_code || "";
  const tcd_decl_first = tcd.declaration_name?.first_name || tcd_first_name || "";
  const tcd_decl_last = tcd.declaration_name?.last_name || tcd_last_name || "";
  const tcd_date = tcd.date || "";
  const tcd_signature_image = tcd.signature_image || "";

  // pre_employment_check
  const pec = safeObj(payload.pre_employment_check);
  const pec_date = pec.pre_date || "";
  const pec_signature_image = pec.signature_image || "";
  const pec_app = safeObj(pec.applicant);
  const pec_addr = safeObj(pec_app.address);
  const pec_first = pec_app.first_name || "";
  const pec_middle = pec_app.middle_name || "";
  const pec_last = pec_app.last_name || "";
  const pec_phone = pec_app.phone_number || "";
  const pec_gender = pec_app.gender || "";
  const pec_status = Array.isArray(pec_app.status) ? pec_app.status : [];
  const pec_address_line =
    [pec_addr.street_1, pec_addr.street_2, pec_addr.city, pec_addr.town, pec_addr.postal_code]
      .filter(Boolean)
      .join(", ") || "";
  const pec_emp = safeObj(pec.employer);
  const pec_org = pec_emp.org_name || "";
  const pec_contact_name = pec_emp.contact_name || "";
  const pec_contact_phone = pec_emp.contact_phone || "";

  // acceptance_and_signatory
  const asg = safeObj(payload.acceptance_and_signatory);
  const as_signature_image = asg.signature_image || "";
  const as_date = asg.date || "";

  const ic = safeObj(payload.license_and_qualification);
  const ic_licences_text = ic.licences_text || "";
  const ic_licences_upload = Array.isArray(ic.licences_upload)
    ? ic.licences_upload
    : ic.licences_upload
      ? [ic.licences_upload]
      : [];
  const ic_insurance_text = ic.insurance_text || "";
  const ic_insurance_upload = Array.isArray(ic.insurance_upload)
    ? ic.insurance_upload
    : ic.insurance_upload
      ? [ic.insurance_upload]
      : [];

  const inv = safeObj(payload.invoicing);
  const inv_withholding_tax = inv.withholding_tax || "";

  return {
    payload,
    photos,
    fullName,
    address,
    prevAddr,
    previous_names,
    mobile,
    email,
    dob,
    ecName,
    ecRel,
    ecPhone,
    rightToWork,
    gender,
    pob,
    ird,
    taxCode,
    bankAcc,
    otherSpecificDetails,
    kiwi_continue,
    kiwi_enrolled,
    applyingRole,
    accDrivingExperience,
    accBackingTrucksTrailers,
    accCriminalConvictions,
    accRelatedClaims,
    accClaimsExplanation,
    wearGlassCondition,
    wearGlassExplain,
    medicalConditionCond,
    medicalConditionExp,
    medicationCond,
    medicationExp,
    vehicleAccidentsCond,
    vehicleAccidentsExp,
    experience_length,
    vehicle_types,
    gearbox_types,
    work_experience,
    metro_linehaul,
    company_1,
    ref0,
    ref1,
    iea_recruitment_date,
    iea_signature_image,
    iea_print_name,
    consent_period,
    holder_name,
    licence_number,
    licence_version,
    signature_image,
    dc_dates,
    tcd_first_name,
    tcd_last_name,
    tcd_ird_number,
    tcd_tax_code,
    tcd_decl_first,
    tcd_decl_last,
    tcd_date,
    tcd_signature_image,
    pec_date,
    pec_signature_image,
    pec_first,
    pec_middle,
    pec_last,
    pec_phone,
    pec_gender,
    pec_status,
    pec_address_line,
    pec_org,
    pec_contact_name,
    pec_contact_phone,
    as_signature_image,
    as_date,
    ic_licences_text,
    ic_licences_upload,
    ic_insurance_text,
    ic_insurance_upload,
    inv_withholding_tax,
  };
}

/** ---------- DOC (Word) HTML ---------- */
export function buildDocHtml(
  row: FormSubmission,
  allowedSections: Set<string>,
  logoUrl?: string
) {
  const show = (key: string, html: string) => (allowedSections.has(key) ? html : "");
  const created_at = row?.created_at;
  const d = extractFields(row);

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Form Submission</title>
<style>
  @page { size: A4; margin: 0; }
  html, body { margin:0 !important; padding:0 !important; }
  body{
    padding:40pt !important;
    font-family:Arial, Helvetica, sans-serif !important;
    line-height:1.45 !important;
    color:#111 !important;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
    font-size:11pt !important;
  }
  .header-band{ margin:-40pt -40pt 14pt -40pt !important; width:calc(100% + 80pt) !important; }
  .hdr-table{ width:100% !important; border-collapse:collapse !important; table-layout:fixed !important; background:#eef2ff !important; }
  .hdr-table td{ vertical-align:middle !important; padding:12pt 40pt !important; }
  .hdr-left{ width:75% !important; }
  .hdr-right{ width:25% !important; text-align:right !important; white-space:nowrap !important; }
  img.logo{ width:280pt !important; height:90pt !important; max-width:280pt !important; max-height:90pt !important; display:block !important; border:0 !important; margin:0 !important; object-fit:contain !important; }
  .header-title{ font-size:16pt !important; font-weight:700 !important; color:#0f172a !important; margin:6pt 0 0 0 !important; }
  .date{ font-size:11pt !important; color:#334155 !important; }
  .bar-wrap{ margin:16pt -40pt 10pt -40pt !important; }
  .bar{ width:100% !important; border-collapse:collapse !important; table-layout:fixed !important; background:#f3f6ff !important; border-top:1pt solid #e6ebff !important; border-bottom:1pt solid #e6ebff !important; }
  .bar td{ padding:10pt 40pt !important; }
  .bar h3{ margin:0; font-size:12.5pt !important; font-weight:700; text-transform:uppercase; letter-spacing:.2px; }
  .bar small{ display:block; margin-top:2pt; font-weight:600; opacity:.75; }

  .section{ margin:0 0 16pt 0 !important; page-break-inside:avoid !important; }
  .kv{ width:100% !important; border-collapse:collapse !important; table-layout:fixed !important; }
  .kv th,.kv td{ text-align:left !important; vertical-align:top !important; padding:8pt 0 !important; background:transparent !important; border:none !important; word-wrap:break-word !important; }
  .kv th{ width:34% !important; font-weight:700 !important; color:#0f172a !important; font-size:13pt !important; }
  .kv td{ width:66% !important; font-size:12pt !important; }

  .subtle{ color:#64748b !important; font-size:10.5pt !important; }
  .chips-inline{ display:block !important; }
  .chip{ display:inline-block !important; padding:3pt 7pt !important; margin:0 4pt 4pt 0 !important; background:#eef2ff !important; color:#111827 !important; border-radius:4pt !important; font-size:11pt !important; }

  .photo{ width:100% !important; max-height:180pt !important; object-fit:contain !important; }
  .dc-signature-img{ height:80pt !important; width:auto !important; object-fit:contain !important; }

  .release-table{ width:100% !important; border-collapse:collapse !important; margin-bottom:18pt !important; }
  .release-table td{ border:1px solid #000 !important; padding:8pt 6pt !important; vertical-align:top !important; font-size:10.5pt !important; line-height:1.35 !important; }

  .sign-table{ width:100% !important; border-collapse:collapse !important; margin-top:12pt !important; }
  .sign-table th,.sign-table td{ border:none !important; padding:6pt 8pt !important; font-size:12pt !important; }
  .sign-table th{ width:30% !important; text-align:left !important; font-weight:700 !important; }

  .dc-table{ width:100% !important; border-collapse:collapse !important; }
  .dc-table td{ border:1px solid #ddd !important; padding:7pt 10pt !important; vertical-align:top !important; }
  .dc-td-label{ background:#f7f7f7 !important; font-weight:600 !important; width:35% !important; white-space:nowrap !important; }
  .dc-td-value{ width:65% !important; }
</style>
</head>
<body>
  <div class="header-band">
    <table class="hdr-table" role="presentation">
      <tr>
        <td class="hdr-left">
          ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" width="280" height="90" />` : ``}
          <div class="header-title">Drive Recruitment Candidate Information Form</div>
        </td>
        <td class="hdr-right"><div class="date">${formatLongDate(created_at)}</div></td>
      </tr>
    </table>
  </div>

  <!-- Personal Details -->
  <div class="section">
    <table class="kv" role="presentation">
      <tr><th>Full Name</th><td>${escapeHtml(d.fullName)}</td></tr>
      <tr><th>Address</th><td>${escapeHtml(d.address)}</td></tr>
      <tr><th>Previous Address</th><td>${escapeHtml(d.prevAddr)}</td></tr>
      <tr><th>Role you are applying for?</th><td>${chips(d.applyingRole)}</td></tr>
      <tr><th>If you selected other, please specify details below</th><td>${escapeHtml(d.otherSpecificDetails)}</td></tr>
      <tr><th>Mobile Number</th><td>${escapeHtml(d.mobile)}</td></tr>
      <tr><th>Email</th><td>${escapeHtml(d.email)}</td></tr>
      <tr><th>Date of Birth</th><td>${escapeHtml(d.dob)}</td></tr>
      <tr><th>Emergency Contact Name</th><td>${escapeHtml(d.ecName)}</td></tr>
      <tr><th>Relationship to you</th><td>${escapeHtml(d.ecRel)}</td></tr>
      <tr><th>Emergency Contact Phone Number</th><td>${escapeHtml(d.ecPhone)}</td></tr>
    </table>
  </div>

  <!-- Licence Photos -->
  <div class="section">
    <table class="kv" role="presentation">
      <tr>
        <th>Please take a photo of the front of your NZ driver’s license</th>
        <td>${d.photos?.front ? `<img class="photo" src="${d.photos.front}" alt="Front of license">` : `<span class="subtle">No image provided</span>`}</td>
      </tr>
      <tr>
        <th>Please take a photo of the back of your NZ driver’s license</th>
        <td>${d.photos?.back ? `<img class="photo" src="${d.photos.back}" alt="Back of license">` : `<span class="subtle">No image provided</span>`}</td>
      </tr>
    </table>
  </div>

  <!-- Additional details -->
  <div class="section">
    <table class="kv">
      <tr><th>Gender</th><td>${escapeHtml(d.gender)}</td></tr>
      <tr><th>Place of Birth</th><td>${escapeHtml(d.pob)}</td></tr>
      <tr><th>Right to Work in NZ</th><td><span class="chip">${escapeHtml(d.rightToWork)}</span></td></tr>
      <tr><th>IRD Number</th><td>${escapeHtml(d.ird)}</td></tr>
      <tr><th>Tax Code</th><td>${escapeHtml(d.taxCode)}</td></tr>
      <tr><th>Bank Account Number</th><td>${escapeHtml(d.bankAcc)}</td></tr>
      <tr><th>Are you already enrolled with Kiwi Saver</th><td><span class="chip">${escapeHtml(d.kiwi_enrolled)}</span></td></tr>
      <tr><th>Do you wish to continue with Kiwi Saver</th><td><span class="chip">${escapeHtml(d.kiwi_continue)}</span></td></tr>
    </table>
  </div>

  <!-- DRIVE APPLICANTS -->
  ${show(
    "drive_applicants",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION– Drive Applicants</h3>
    </td></tr></table></div>
    <div class="section">
      <table class="kv">
        <tr><th>How many years driving experience for your current class</th><td><span class="chip">${escapeHtml(
      d.accDrivingExperience
    )}</span></td></tr>
        <tr><th>Experienced with backing trucks/trailers? If so, please specify</th><td>${escapeHtml(
      d.accBackingTrucksTrailers
    )}</td></tr>
        <tr><th>Any criminal convictions</th><td><span class="chip">${escapeHtml(
      d.accCriminalConvictions?.condition
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.accCriminalConvictions?.explain)}</td></tr>
        <tr><th>Any ACC related claims in last 5 years</th><td><span class="chip">${escapeHtml(
      d.accRelatedClaims
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.accClaimsExplanation)}</td></tr>
        <tr><th>Do you wear glasses or contacts</th><td><span class="chip">${escapeHtml(
      d.wearGlassCondition
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.wearGlassExplain)}</td></tr>
        <tr><th>Existing medical conditions</th><td><span class="chip">${escapeHtml(
      d.medicalConditionCond
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.medicalConditionExp)}</td></tr>
        <tr><th>Are you taking any medication</th><td><span class="chip">${escapeHtml(
      d.medicationCond
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.medicationExp)}</td></tr>
        <tr><th>Vehicle accidents in the past 10 years</th><td><span class="chip">${escapeHtml(
      d.vehicleAccidentsCond
    )}</span></td></tr>
        <tr><th>If Yes, please explain</th><td>${escapeHtml(d.vehicleAccidentsExp)}</td></tr>
      </table>
    </div>
    `
  )}

  <!-- DRIVING EXPERIENCE -->
  ${show(
    "driving_experience",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION– DRIVING EXPERIENCE</h3>
    </td></tr></table></div>
    <div class="section">
      <table class="kv">
        <tr><th>Months/years of CLASS experience</th><td>${escapeHtml(d.experience_length)}</td></tr>
        <tr><th>Combination vehicle types</th><td>${chips(d.vehicle_types)}</td></tr>
        <tr><th>Gearbox types</th><td>${chips(d.gearbox_types)}</td></tr>
        <tr><th>Companies worked for (1–5 years)</th><td>${escapeHtml(d.work_experience)}</td></tr>
        <tr><th>Open to both metro and linehaul?</th><td><span class="chip">${escapeHtml(
      d.metro_linehaul
    )}</span></td></tr>
      </table>
    </div>
    `
  )}

  <!-- EMPLOYMENT HISTORY -->
  ${show(
    "employment_history",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION– EMPLOYMENT HISTORY</h3>
    </td></tr></table></div>
    <div class="section">
      <table class="kv">
        <tr><th>Company Name</th><td>${escapeHtml(d.company_1?.name)}</td></tr>
        <tr><th>Your Title</th><td>${escapeHtml(d.company_1?.title)}</td></tr>
        <tr><th>Duties</th><td>${escapeHtml(d.company_1?.duties)}</td></tr>
        <tr><th>Reason for Leaving</th><td>${escapeHtml(d.company_1?.reason_for_leaving)}</td></tr>
        <tr><th>Dates</th><td>${escapeHtml(d.company_1?.dates)}</td></tr>
      </table>
      <p>We also require two current work-related reference contacts:</p>
      <table class="kv">
        <tr><th>Name</th><td>${escapeHtml(d.ref0?.name_first)} ${escapeHtml(d.ref0?.name_last)}</td></tr>
        <tr><th>Company</th><td>${escapeHtml(d.ref0?.company)}</td></tr>
        <tr><th>Position Held</th><td>${escapeHtml(d.ref0?.position)}</td></tr>
        <tr><th>Phone Number</th><td>${escapeHtml(d.ref0?.phone)}</td></tr>

        <tr><th>Name</th><td>${escapeHtml(d.ref1?.name_first)} ${escapeHtml(d.ref1?.name_last)}</td></tr>
        <tr><th>Company</th><td>${escapeHtml(d.ref1?.company)}</td></tr>
        <tr><th>Position Held</th><td>${escapeHtml(d.ref1?.position)}</td></tr>
        <tr><th>Phone Number</th><td>${escapeHtml(d.ref1?.phone)}</td></tr>
      </table>
    </div>
    `
  )}

  <!-- INDIVIDUAL EMPLOYMENT AGREEMENT CASUAL -->
  ${show(
    "independent_contractor",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION – Independent Contractor</h3>
    </td></tr></table></div>
    <div class="section">
      <p><strong>Between</strong><br>DRIVE Recruitment Ltd trading as DRIVE Recruitment (the Employer)<br>Situated at 7 Port Road, Seaview, Lower Hutt</p>
      <p><strong>AND</strong></p>
      <div><strong>Print Name:</strong> ${escapeHtml(d.iea_print_name)}</div>
      <p><strong>Commencement:</strong> ${escapeHtml(d.iea_recruitment_date)}</p>
      <table class="sign-table" role="presentation">
        <tr>
          <th>Signature</th>
          <td><img src="${escapeHtml(d.iea_signature_image)}" alt="Signature" class="dc-signature-img"></td>
        </tr>
        <tr>
          <th>Date</th>
          <td>${formatLongDate(d.iea_recruitment_date)}</td>
        </tr>
      </table>
    </div>
    `
  )}

  <!-- DRIVERS CHECK (+ key TAX CODE bits merged like the original) -->
  ${show(
    "driver_check",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION – DRIVERS CHECK</h3>
    </td></tr></table></div>

    <div class="section">
      <table class="kv">
        <tr><th>I,</th><td><strong>${escapeHtml(d.holder_name)}</strong></td></tr>
        <tr><th>Service</th><td>Waka Kotahi NZ Transport Agency Driver Check</td></tr>
        <tr><th>Driver licence number*</th><td><strong>${escapeHtml(d.licence_number)}</strong></td></tr>
        <tr><th>Driver licence version number*</th><td><strong>${escapeHtml(d.licence_version)}</strong></td></tr>
        <tr><th>Period of consent</th><td>${escapeHtml(d.consent_period)}</td></tr>
      </table>

      <table class="sign-table" role="presentation">
        <tr><th>Licence holder’s signature</th><td><img src="${escapeHtml(
      d.signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
        <tr><th>Date</th><td>${formatLongDate(d.dc_dates)}</td></tr>
      </table>

      <h4>Tax Code Declaration (Key)</h4>
      <table class="dc-table">
        <tr><td class="dc-td-label">Name</td><td class="dc-td-value">${escapeHtml(d.tcd_first_name)} ${escapeHtml(
      d.tcd_last_name
    )}</td></tr>
        <tr><td class="dc-td-label">IRD Number</td><td class="dc-td-value">${escapeHtml(d.tcd_ird_number)}</td></tr>
        <tr><td class="dc-td-label">Tax Code</td><td class="dc-td-value">${escapeHtml(d.tcd_tax_code)}</td></tr>
        <tr><td class="dc-td-label">Signature</td><td class="dc-td-value"><img src="${escapeHtml(
      d.tcd_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
        <tr><td class="dc-td-label">Date</td><td class="dc-td-value">${formatLongDate(d.tcd_date)}</td></tr>
      </table>
    </div>
    `
  )}

  <!-- TAX CODE DECLARATION (standalone) -->
  ${show(
    "tax_code_declaration",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION – TAX CODE DECLARATION</h3>
    </td></tr></table></div>
    <div class="section">
      <table class="dc-table">
        <tr><td class="dc-td-label">Name</td><td class="dc-td-value">${escapeHtml(d.tcd_first_name)} ${escapeHtml(
      d.tcd_last_name
    )}</td></tr>
        <tr><td class="dc-td-label">IRD Number</td><td class="dc-td-value">${escapeHtml(d.tcd_ird_number)}</td></tr>
        <tr><td class="dc-td-label">Tax Code</td><td class="dc-td-value">${escapeHtml(d.tcd_tax_code)}</td></tr>
        <tr><td class="dc-td-label">Signature</td><td class="dc-td-value"><img src="${escapeHtml(
      d.tcd_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
        <tr><td class="dc-td-label">Date</td><td class="dc-td-value">${formatLongDate(d.tcd_date)}</td></tr>
      </table>
    </div>
    `
  )}

  <!-- PRE-EMPLOYMENT CHECK -->
  ${show(
    "pre_employment_check",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION – PRE-EMPLOYMENT CHECK REQUEST FOR ACC CLAIMS INJURY HISTORY</h3>
      <small>Te Kaporeihana Āwhina Hunga Whara</small>
    </td></tr></table></div>

    <div class="section">
      <h4>PART A: IDENTIFYING DETAILS</h4>
      <table class="dc-table">
        <tr><td class="dc-td-label">Name</td><td class="dc-td-value">${escapeHtml(d.pec_first)} ${escapeHtml(
      d.pec_middle
    )} ${escapeHtml(d.pec_last)}</td></tr>
        <tr><td class="dc-td-label">Date of Birth</td><td class="dc-td-value">${formatLongDate(d.dob)}</td></tr>
        <tr><td class="dc-td-label">Phone</td><td class="dc-td-value">${escapeHtml(d.pec_phone)}</td></tr>
        <tr><td class="dc-td-label">Gender</td><td class="dc-td-value">${escapeHtml(d.pec_gender)}</td></tr>
        <tr><td class="dc-td-label">(Please Tick)</td><td class="dc-td-value">${chips(d.pec_status)}</td></tr>
        <tr><td class="dc-td-label">Address</td><td class="dc-td-value">${escapeHtml(d.pec_address_line)}</td></tr>
      </table>

      <h4>PART A: EMPLOYER OR RECRUITMENT AGENCY DETAILS</h4>
      <table class="dc-table">
        <tr><td class="dc-td-label">Organisation Name</td><td class="dc-td-value">${escapeHtml(d.pec_org)}</td></tr>
        <tr><td class="dc-td-label">Contact Person’s Name</td><td class="dc-td-value">${escapeHtml(
      d.pec_contact_name
    )}</td></tr>
        <tr><td class="dc-td-label">Contact Phone Number</td><td class="dc-td-value">${escapeHtml(
      d.pec_contact_phone
    )}</td></tr>
      </table>

      <h4>PART B: CONSENT FOR ACC TO RELEASE INFORMATION</h4>
      <table class="dc-table">
        <tr><td class="dc-td-label">Job Applicant’s Signature</td><td class="dc-td-value"><img src="${escapeHtml(
      d.pec_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
        <tr><td class="dc-td-label">Date</td><td class="dc-td-value">${formatLongDate(d.pec_date)}</td></tr>
      </table>
    </div>
    `
  )}

  <!-- ACCEPTANCE AND SIGNATORY -->
  ${show(
    "acceptance_and_signatory",
    `
    <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>SECTION – ACCEPTANCE AND SIGNATORY</h3>
      <small>Te Kaporeihana Āwhina Hunga Whara</small>
    </td></tr></table></div>

    <div class="section">
      <p>Your authority to release information</p>
      <p>Please tick the boxes below if you agree</p>

      <table class="release-table">
        <tr>
          <td>I authorise the Criminal Records Unit, Ministry of Justice, to provide me with the details of any criminal convictions I may have which are held on the Ministry of Justice's computer system.</td>
          <td>DRIVE Recruitment Ltd (DRIVE) will contact the referees you have listed to obtain references. DRIVE will also gather and maintain personal information related to your application in a confidential manner. By ticking this box and signing below, you consent to DRIVE and its affiliates collecting this information.</td>
          <td>You confirm that all details provided are accurate and truthful. Additionally, you agree to allow DRIVE to refer you to their clients for potential employment opportunities and understand that you will not independently seek employment with DRIVE's clients.</td>
          <td>By ticking this box &amp; signing below, you give DRIVE and its associate’s permission to access your driving history by performing a driver check.</td>
          <td>By ticking this box &amp; signing below, you give DRIVE and its associate’s permission to complete a Ministry of Justice criminal record check.</td>
          <td>I acknowledge that I can withdraw my consent or request to access, correct, or delete my information at any time. I confirm that the information provided in this form is accurate and complete to the best of my knowledge. I consent to my information being used as described above.</td>
        </tr>
      </table>

      <table class="sign-table" role="presentation">
        <tr><th>Job applicant’s signature:</th><td><img src="${escapeHtml(
      d.as_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
        <tr><th>Date:</th><td>${formatLongDate(d.as_date)}</td></tr>
      </table>
    </div>
    `
  )}

      ${show(
    "license_qualification_invoicing",
    `   
      <div class="bar-wrap"><table class="bar" role="presentation"><tr><td>
      <h3>LICENSE, QUALIFICATIONS AND INVOICING</h3>
    </td></tr></table></div>
        
      <div class="section">
        <table class="kv">
          <tr><th>Licences and compliance details</th><td>${escapeHtml(d.ic_licences_text)}</td></tr>
          <tr><th>Licences attachments</th><td>${attachmentLinks(d.ic_licences_upload)}</td></tr>
          <tr><th>Insurance details</th><td>${escapeHtml(d.ic_insurance_text)}</td></tr>
          <tr><th>Insurance attachments</th><td>${attachmentLinks(d.ic_insurance_upload)}</td></tr>
          <tr><th>Withholding tax</th><td><span class="chip">${escapeHtml(d.inv_withholding_tax)}</span></td></tr>
        </table>
      </div>
      `
  )}



</body>
</html>
`.trim();
}

/** ---------- PDF (print) HTML ---------- */
export function buildPdfHtml(
  row: FormSubmission,
  allowedSections: Set<string>,
  logoUrl?: string
) {
  const show = (key: string, html: string) => (allowedSections.has(key) ? html : "");
  const created_at = row?.created_at;
  const d = extractFields(row);

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Form Submission</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; line-height: 1.6; font-size: 16px; }
  .page { padding: 0 40px; }
  .header { display:flex; justify-content:space-between; gap:16px; background:#eef2ff; margin-bottom:12px; padding:40px 40px 12px; margin-left:-40px; margin-right:-40px; }
  .header-left { display:flex; flex-direction:column; gap:4px; min-width:0; }
  img.logo { width:260px; height:auto; max-height:100px; display:block; }
  .header-title { font-size: 18px; font-weight:700; color:#0f172a; line-height:1.2; margin-top: 16px; }
  .date { font-size: 14px; color:#334155; white-space:nowrap; align-self:center; }
  .section { padding: 0 0 18px; margin: 0 0 18px; }
  .kv { width:100%; border-collapse:collapse; table-layout:fixed; }
  .kv th,.kv td { text-align:left; vertical-align:top; padding:12px 0; word-wrap:break-word; }
  .kv th { width:36%; color:#111827; font-weight:700; font-size:18px; }
  .kv td { font-size:18px; }
  .chips-inline { display:flex; flex-wrap:wrap; gap:8px; }
  .chip { display:inline-block; padding:6px 12px; font-size:14px; background:#eef2ff; color:#111827; }
  .photo { width:100%; max-height:200px; object-fit:contain; }
  .subtle { color:#64748b; font-size:14px; }

  .pe-headbar { background:#f3f6ff; padding:14px 40px; margin-left:-40px; margin-right:-40px; }
  .pe-headbar h3 { margin:0; letter-spacing:.2px; font-weight:700; text-transform:uppercase; line-height:1.35; }

  .release-table { width:100%; border-collapse:collapse; margin-bottom:18px; }
  .release-table td { border:1px solid #000; padding:8px 6px; vertical-align:top; }

  .sign-table { width:100%; border-collapse:collapse; margin-top:16px; }
  .sign-table th,.sign-table td { border:none; padding:6px 8px; }
  .sign-table th { width:30%; text-align:left; font-weight:700; }

  .dc-table{ width:100%; border-collapse:collapse; }
  .dc-table td{ border:1px solid #ddd; padding:7px 10px; vertical-align:top; }
  .dc-td-label{ background:#f7f7f7; font-weight:600; width:35%; white-space:nowrap; }
  .dc-td-value{ width:65%; }
  .dc-signature-img{ height:80px; width:auto; object-fit:contain; }
</style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="header-left">
        ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo" />` : ""}
        <h1 class="header-title">Drive Recruitment Candidate Information Form</h1>
      </div>
      <div class="date">${formatLongDate(created_at)}</div>
    </div>

    <!-- Personal Details -->
    <div class="section">
      <table class="kv">
        <tr><th>Full Name</th><td>${escapeHtml(d.fullName)}</td></tr>
        <tr><th>Address</th><td>${escapeHtml(d.address)}</td></tr>
        <tr><th>Previous Address</th><td>${escapeHtml(d.prevAddr)}</td></tr>
        <tr><th>Role you are applying for?</th><td>${chips(d.applyingRole)}</td></tr>
        <tr><th>If you selected other, please specify details below</th><td>${escapeHtml(d.otherSpecificDetails)}</td></tr>
        <tr><th>Mobile Number</th><td>${escapeHtml(d.mobile)}</td></tr>
        <tr><th>Email</th><td>${escapeHtml(d.email)}</td></tr>
        <tr><th>Date of Birth</th><td>${escapeHtml(d.dob)}</td></tr>
        <tr><th>Emergency Contact Name</th><td>${escapeHtml(d.ecName)}</td></tr>
        <tr><th>Relationship to you</th><td>${escapeHtml(d.ecRel)}</td></tr>
        <tr><th>Emergency Contact Phone Number</th><td>${escapeHtml(d.ecPhone)}</td></tr>
      </table>
    </div>

    <!-- Licence Photos -->
    <div class="section">
      <table class="kv">
        <tr>
          <th>Please take a photo of the front of your NZ driver’s license</th>
          <td>${d.photos?.front ? `<img class="photo" src="${d.photos.front}" alt="Front of license">` : `<div class="subtle">No image provided</div>`}</td>
        </tr>
        <tr>
          <th>Please take a photo of the back of your NZ driver’s license</th>
          <td>${d.photos?.back ? `<img class="photo" src="${d.photos.back}" alt="Back of license">` : `<div class="subtle">No image provided</div>`}</td>
        </tr>
      </table>
    </div>

    <!-- Additional details -->
    <div class="section">
      <table class="kv">
        <tr><th>Gender</th><td>${escapeHtml(d.gender)}</td></tr>
        <tr><th>Place of Birth</th><td>${escapeHtml(d.pob)}</td></tr>
        <tr><th>Right to Work in NZ</th><td><span class="chip">${escapeHtml(d.rightToWork)}</span></td></tr>
        <tr><th>IRD Number</th><td>${escapeHtml(d.ird)}</td></tr>
        <tr><th>Tax Code</th><td>${escapeHtml(d.taxCode)}</td></tr>
        <tr><th>Bank Account Number</th><td>${escapeHtml(d.bankAcc)}</td></tr>
        <tr><th>Are you already enrolled with Kiwi Saver</th><td><span class="chip">${escapeHtml(d.kiwi_enrolled)}</span></td></tr>
        <tr><th>Do you wish to continue with Kiwi Saver</th><td><span class="chip">${escapeHtml(d.kiwi_continue)}</span></td></tr>
      </table>
    </div>

    <!-- DRIVE APPLICANTS -->
    ${show(
    "drive_applicants",
    `
      <div class="pe-headbar"><h3>SECTION– Drive Applicants</h3></div>
      <div class="section">
        <table class="kv">
          <tr><th>How many years driving experience for your current class</th><td><span class="chip">${escapeHtml(
      d.accDrivingExperience
    )}</span></td></tr>
          <tr><th>Experienced with backing trucks/trailers? If so, please specify</th><td>${escapeHtml(
      d.accBackingTrucksTrailers
    )}</td></tr>
          <tr><th>Any criminal convictions</th><td><span class="chip">${escapeHtml(
      d.accCriminalConvictions?.condition
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.accCriminalConvictions?.explain)}</td></tr>
          <tr><th>Any ACC related claims in last 5 years</th><td><span class="chip">${escapeHtml(
      d.accRelatedClaims
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.accClaimsExplanation)}</td></tr>
          <tr><th>Do you wear glasses or contacts</th><td><span class="chip">${escapeHtml(
      d.wearGlassCondition
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.wearGlassExplain)}</td></tr>
          <tr><th>Existing medical conditions</th><td><span class="chip">${escapeHtml(
      d.medicalConditionCond
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.medicalConditionExp)}</td></tr>
          <tr><th>Are you taking any medication</th><td><span class="chip">${escapeHtml(
      d.medicationCond
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.medicationExp)}</td></tr>
          <tr><th>Vehicle accidents in the past 10 years</th><td><span class="chip">${escapeHtml(
      d.vehicleAccidentsCond
    )}</span></td></tr>
          <tr><th>If Yes, please explain</th><td>${escapeHtml(d.vehicleAccidentsExp)}</td></tr>
        </table>
      </div>
      `
  )}

    <!-- DRIVING EXPERIENCE -->
    ${show(
    "driving_experience",
    `
      <div class="pe-headbar"><h3>SECTION– DRIVING EXPERIENCE</h3></div>
      <div class="section">
        <table class="kv">
          <tr><th>Months/years of CLASS experience</th><td>${escapeHtml(d.experience_length)}</td></tr>
          <tr><th>Combination vehicle types</th><td>${chips(d.vehicle_types)}</td></tr>
          <tr><th>Gearbox types</th><td>${chips(d.gearbox_types)}</td></tr>
          <tr><th>Companies worked for (1–5 years)</th><td>${escapeHtml(d.work_experience)}</td></tr>
          <tr><th>Open to both metro and linehaul?</th><td><span class="chip">${escapeHtml(
      d.metro_linehaul
    )}</span></td></tr>
        </table>
      </div>
      `
  )}

    <!-- EMPLOYMENT HISTORY -->
    ${show(
    "employment_history",
    `
      <div class="pe-headbar"><h3>SECTION– EMPLOYMENT HISTORY</h3></div>
      <div class="section">
        <table class="kv">
          <tr><th>Company Name</th><td>${escapeHtml(d.company_1?.name)}</td></tr>
          <tr><th>Your Title</th><td>${escapeHtml(d.company_1?.title)}</td></tr>
          <tr><th>Duties</th><td>${escapeHtml(d.company_1?.duties)}</td></tr>
          <tr><th>Reason for Leaving</th><td>${escapeHtml(d.company_1?.reason_for_leaving)}</td></tr>
          <tr><th>Dates</th><td>${escapeHtml(d.company_1?.dates)}</td></tr>
        </table>
        <p>We also require two current work-related reference contacts:</p>
        <table class="kv">
          <tr><th>Name</th><td>${escapeHtml(d.ref0?.name_first)} ${escapeHtml(d.ref0?.name_last)}</td></tr>
          <tr><th>Company</th><td>${escapeHtml(d.ref0?.company)}</td></tr>
          <tr><th>Position Held</th><td>${escapeHtml(d.ref0?.position)}</td></tr>
          <tr><th>Phone Number</th><td>${escapeHtml(d.ref0?.phone)}</td></tr>

          <tr><th>Name</th><td>${escapeHtml(d.ref1?.name_first)} ${escapeHtml(d.ref1?.name_last)}</td></tr>
          <tr><th>Company</th><td>${escapeHtml(d.ref1?.company)}</td></tr>
          <tr><th>Position Held</th><td>${escapeHtml(d.ref1?.position)}</td></tr>
          <tr><th>Phone Number</th><td>${escapeHtml(d.ref1?.phone)}</td></tr>
        </table>
      </div>
      `
  )}

    <!-- INDEPENDENT CONTRACTOR -->
    ${show(
    "independent_contractor",
    `
      <div class="pe-headbar"><h3>SECTION – Independent Contractor</h3></div>
      <div class="section">
        <p><strong>Between</strong><br>DRIVE Recruitment Ltd trading as DRIVE Recruitment (the Employer)<br>Situated at 7 Port Road, Seaview, Lower Hutt</p>
        <p><strong>AND</strong> ${escapeHtml(d.iea_print_name)}</p>
        <p><strong>Commencement:</strong> ${escapeHtml(d.iea_recruitment_date)}</p>
        <table class="sign-table" role="presentation">
          <tr>
            <th>Signature</th>
            <td><img src="${escapeHtml(d.iea_signature_image)}" alt="Signature" class="dc-signature-img"></td>
          </tr>
          <tr>
            <th>Date</th>
            <td>${formatLongDate(d.iea_recruitment_date)}</td>
          </tr>
        </table>
      </div>
      `
  )}

    <!-- DRIVERS CHECK -->
    ${show(
    "driver_check",
    `
      <div class="pe-headbar"><h3>SECTION – DRIVERS CHECK</h3></div>
      <div class="section">
        <table class="kv">
          <tr><th>I,</th><td><strong>${escapeHtml(d.holder_name)}</strong></td></tr>
          <tr><th>Service</th><td>Waka Kotahi NZ Transport Agency Driver Check</td></tr>
          <tr><th>Driver licence number*</th><td><strong>${escapeHtml(d.licence_number)}</strong></td></tr>
          <tr><th>Driver licence version number*</th><td><strong>${escapeHtml(d.licence_version)}</strong></td></tr>
          <tr><th>Period of consent</th><td>${escapeHtml(d.consent_period)}</td></tr>
        </table>
        <table class="sign-table" role="presentation">
          <tr><th>Licence holder’s signature</th><td><img src="${escapeHtml(
      d.signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
          <tr><th>Date</th><td>${formatLongDate(d.dc_dates)}</td></tr>
        </table>
      </div>
      `
  )}

    <!-- TAX CODE DECLARATION (key table) -->
    ${show(
    "tax_code_declaration",
    `
      <div class="pe-headbar"><h3>SECTION – TAX CODE DECLARATION</h3></div>
      <div class="section">
        <table class="dc-table">
          <tr><td class="dc-td-label">Name</td><td class="dc-td-value">${escapeHtml(d.tcd_first_name)} ${escapeHtml(
      d.tcd_last_name
    )}</td></tr>
          <tr><td class="dc-td-label">IRD Number</td><td class="dc-td-value">${escapeHtml(d.tcd_ird_number)}</td></tr>
          <tr><td class="dc-td-label">Tax Code</td><td class="dc-td-value">${escapeHtml(d.tcd_tax_code)}</td></tr>
          <tr><td class="dc-td-label">Signature</td><td class="dc-td-value"><img src="${escapeHtml(
      d.tcd_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
          <tr><td class="dc-td-label">Date</td><td class="dc-td-value">${formatLongDate(d.tcd_date)}</td></tr>
        </table>
      </div>
      `
  )}

    <!-- PRE-EMPLOYMENT CHECK -->
    ${show(
    "pre_employment_check",
    `
      <div class="pe-headbar"><h3>SECTION – PRE-EMPLOYMENT CHECK REQUEST FOR ACC CLAIMS INJURY HISTORY</h3><small>Te Kaporeihana Āwhina Hunga Whara</small></div>
      <div class="section">
        <h4>PART A: IDENTIFYING DETAILS</h4>
        <table class="dc-table">
          <tr><td class="dc-td-label">Name</td><td class="dc-td-value">${escapeHtml(d.pec_first)} ${escapeHtml(
      d.pec_middle
    )} ${escapeHtml(d.pec_last)}</td></tr>
          <tr><td class="dc-td-label">Date of Birth</td><td class="dc-td-value">${formatLongDate(d.dob)}</td></tr>
          <tr><td class="dc-td-label">Phone</td><td class="dc-td-value">${escapeHtml(d.pec_phone)}</td></tr>
          <tr><td class="dc-td-label">Gender</td><td class="dc-td-value">${escapeHtml(d.pec_gender)}</td></tr>
          <tr><td class="dc-td-label">(Please Tick)</td><td class="dc-td-value">${chips(d.pec_status)}</td></tr>
          <tr><td class="dc-td-label">Address</td><td class="dc-td-value">${escapeHtml(d.pec_address_line)}</td></tr>
        </table>

        <h4>PART A: EMPLOYER OR RECRUITMENT AGENCY DETAILS</h4>
        <table class="dc-table">
          <tr><td class="dc-td-label">Organisation Name</td><td class="dc-td-value">${escapeHtml(d.pec_org)}</td></tr>
          <tr><td class="dc-td-label">Contact Person’s Name</td><td class="dc-td-value">${escapeHtml(
      d.pec_contact_name
    )}</td></tr>
          <tr><td class="dc-td-label">Contact Phone Number</td><td class="dc-td-value">${escapeHtml(
      d.pec_contact_phone
    )}</td></tr>
        </table>

        <h4>PART B: CONSENT FOR ACC TO RELEASE INFORMATION</h4>
        <table class="dc-table">
          <tr><td class="dc-td-label">Job Applicant’s Signature</td><td class="dc-td-value"><img src="${escapeHtml(
      d.pec_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
          <tr><td class="dc-td-label">Date</td><td class="dc-td-value">${formatLongDate(d.pec_date)}</td></tr>
        </table>
      </div>
      `
  )}

    <!-- ACCEPTANCE AND SIGNATORY -->
    ${show(
    "acceptance_and_signatory",
    `
      <div class="pe-headbar"><h3>SECTION – ACCEPTANCE AND SIGNATORY</h3></div>
      <div class="section">
        <p>Your authority to release information</p>
        <p>Please tick the boxes below if you agree</p>
        <table class="release-table">
          <tr>
            <td>I authorise the Criminal Records Unit, Ministry of Justice, to provide me with details of any criminal convictions.</td>
            <td>DRIVE may contact referees and securely hold personal information for recruitment purposes.</td>
            <td>You confirm details are accurate and consent to DRIVE referrals to clients.</td>
            <td>Consent to driver check.</td>
            <td>Consent to criminal record check.</td>
            <td>I can withdraw consent; info may be accessed/updated/deleted.</td>
          </tr>
        </table>
        <table class="sign-table" role="presentation">
          <tr><th>Job applicant’s signature:</th><td><img src="${escapeHtml(
      d.as_signature_image
    )}" alt="Signature" class="dc-signature-img"></td></tr>
          <tr><th>Date:</th><td>${formatLongDate(d.as_date)}</td></tr>
        </table>
      </div>
      `
  )}

    ${show(
    "license_qualification_invoicing",
    `
      <div class="pe-headbar"><h3>SECTION – LICENSE, QUALIFICATIONS AND INVOICING</h3></div>
      <div class="section">
        <table class="kv">
          <tr><th>Licences and compliance details</th><td>${escapeHtml(d.ic_licences_text)}</td></tr>
          <tr><th>Licences attachments</th><td>${attachmentLinks(d.ic_licences_upload)}</td></tr>
          <tr><th>Insurance details</th><td>${escapeHtml(d.ic_insurance_text)}</td></tr>
          <tr><th>Insurance attachments</th><td>${attachmentLinks(d.ic_insurance_upload)}</td></tr>
          <tr><th>Withholding tax</th><td><span class="chip">${escapeHtml(d.inv_withholding_tax)}</span></td></tr>
        </table>
      </div>
      `
  )}
  </div>
</body>
</html>
`.trim();
}

/** ---------- NEW: Payroll-only DOC (Word) HTML ---------- */
export function buildPayrollDocHtml(row: FormSubmission, logoUrl?: string) {
  const d = extractFields(row);

  const esc = (v: any) =>
    String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  const fmt = (v: any) => (v ? esc(v) : "—");

  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Payroll Details</title>
<style>
  @page { size: A4; margin: 0; }
  html, body { margin:0 !important; padding:0 !important; }
  body{
    padding:40pt !important;
    font-family:Arial, Helvetica, sans-serif !important;
    line-height:1.45 !important;
    color:#111 !important;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
    font-size:11pt !important;
  }
  .header-band{ margin:-40pt -40pt 14pt -40pt !important; width:calc(100% + 80pt) !important; }
  .hdr{ width:100%; border-collapse:collapse; table-layout:fixed; background:#eef2ff; }
  .hdr td{ padding:14pt 40pt; vertical-align:middle; }
  .hdr-left{ width:75%; }
  .hdr-right{ width:25%; text-align:right; white-space:nowrap; }

  .title{ font-size:16pt; font-weight:700; color:#0f172a; margin-top:6pt; }

  .kv{ width:100%; border-collapse:collapse; table-layout:fixed; margin-top:6pt; }
  .kv th,.kv td{ text-align:left; vertical-align:top; padding:8pt 0; word-wrap:break-word; }
  .kv th{ width:36%; font-weight:700; color:#0f172a; font-size:12.5pt; }
  .kv td{ width:64%; font-size:12pt; }

  .note{ color:#475569; font-size:10pt; margin-left:6pt; }
</style>
</head>
<body>
  <div class="header-band">
    <table class="hdr" role="presentation">
      <tr>
        <td class="hdr-left">
          ${logoUrl ? `<img class="logo" src="${logoUrl}" alt="Logo"  width="280" height="90" />` : ``}
          <div class="title">Payroll Details (Candidate)</div>
        </td>
        <td class="hdr-right">
          <div>${new Date().toLocaleDateString("en-NZ", { year: "numeric", month: "long", day: "numeric" })}</div>
        </td>
      </tr>
    </table>
  </div>

  <table class="kv" role="presentation">
    <tr><th>Full name</th><td>${fmt(d.fullName)}</td></tr>
    <tr><th>Other previous names <span class="note">(for Ministry of Justice only)</span></th><td>${fmt(d.previous_names)}</td></tr>
    <tr><th>Address</th><td>${fmt(d.address)}</td></tr>
    <tr><th>Previous address <span class="note">(for Ministry of Justice only)</span></th><td>${fmt(d.prevAddr)}</td></tr>
    <tr><th>Driver Licence details <span class="note">(for MOJ only)</span></th>
        <td>
          Number: ${fmt(d.licence_number)}<br/>
          Version: ${fmt(d.licence_version)}
        </td>
    </tr>
    <tr><th>Phone</th><td>${fmt(d.mobile)}</td></tr>
    <tr><th>Email</th><td>${fmt(d.email)}</td></tr>
    <tr><th>Date of birth</th><td>${fmt(d.dob)}</td></tr>
    <tr><th>KiwiSaver</th><td>Enrolled: ${fmt(d.kiwi_enrolled)} &nbsp; | &nbsp; Continue: ${fmt(d.kiwi_continue)}</td></tr>
    <tr><th>Bank account</th><td>${fmt(d.bankAcc)}</td></tr>
    <tr><th>IRD number</th><td>${fmt(d.ird)}</td></tr>
    <tr><th>Tax code</th><td>${fmt(d.taxCode)}</td></tr>
    <tr><th>Eligibility to work <span class="note">(optional)</span></th><td>${fmt(d.rightToWork)}</td></tr>
  </table>

  <div class="section">
    <table class="kv" role="presentation">
      <tr><th>License, Qualifications and Invoicing</th><td></td></tr>
      <tr><th>Licences and compliance details</th><td>${fmt(d.ic_licences_text)}</td></tr>
      <tr><th>Licences attachments</th><td>${attachmentLinks(d.ic_licences_upload)}</td></tr>
      <tr><th>Insurance details</th><td>${fmt(d.ic_insurance_text)}</td></tr>
      <tr><th>Insurance attachments</th><td>${attachmentLinks(d.ic_insurance_upload)}</td></tr>
       <tr><th>Withholding tax</th><td>${fmt(d.inv_withholding_tax)}</td></tr>
    </table>
  </div>
</body>
</html>
`.trim();
}
