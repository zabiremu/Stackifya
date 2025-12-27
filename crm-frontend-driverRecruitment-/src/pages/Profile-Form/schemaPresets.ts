// src/pages/Profile-Form/schemaPresets.ts
export type Option = { label: string; value: string };
export type BaseField = {
  name: string;
  label?: string;
  required?: boolean;
  help?: string;
  // Optional conditional visibility (future-proof)
  show_if?:
  | {
    field: string;
    op?: "eq" | "neq" | "in" | "nin" | "contains";
    value?: string | string[];
  }
  | Array<{
    field: string;
    op?: "eq" | "neq" | "in" | "nin" | "contains";
    value?: string | string[];
  }>;
};
export type NoteField = BaseField & {
  type: "note";
};
export type TextField = BaseField & {
  type: "text" | "email" | "tel" | "date" | "number" ;
};
export type TextAreaField = BaseField & { type: "textarea"; rows?: number };
export type FileField = BaseField & {
  type: "file";
  accept?: string;
  multiple?: boolean;
};
export type RadioField = BaseField & { type: "radio"; options: Option[] };
export type CheckboxField = BaseField & { type: "checkbox"; options: Option[] };
export type SelectField = BaseField & {
  type: "select";
  multiple?: boolean;
  options: Option[];
};

export type SectionField =
  | TextField
  | TextAreaField
  | FileField
  | RadioField
  | CheckboxField
  | SelectField
  | NoteField; // 👈 add this;

export type Section = { key: string; title: string; fields: SectionField[] };

// ---------- helpers ----------
export const yearsOptions = (n: number = 5): Option[] => {
  const opts: Option[] = [];
  for (let i = 1; i < n; i++)
    opts.push({ label: `${i} Year${i === 1 ? "" : "s"}`, value: String(i) });
  opts.push({ label: `${n}+ Years`, value: `${n}+` });
  return opts;
};
//@ts-ignore
const YES_NO: Option[] = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];
//@ts-ignore
const A0A4Scale: Option[] = [
  { label: "A0 – Unfamiliar / Untested", value: "A0" },
  { label: "A1 – Entry Level – Minimal competency", value: "A1" },
  { label: "A2 – Trainee – May require supervision", value: "A2" },
  { label: "A3 – Competent – Skilled & capable", value: "A3" },
  { label: "A4 – Expert – Can interpret plans & lead a crew", value: "A4" },
];

// ---------- identity ---------
// const candidate_details: Section = {
//   key: "candidate_details",
//   title: "Candidate Details",
//   fields: [
//     { type: "text", name: "first_name", label: "First Name", required: true },
//     { type: "text", name: "middle_name", label: "Middle Name" },
//     { type: "text", name: "last_name", label: "Last Name", required: true },
//     { type: "tel", name: "phone_number", label: "Phone Number" },
//     { type: "email", name: "driver_profile_email", label: "Email" },
//     {
//       type: "text",
//       name: "street_address",
//       label: "Street Address",
//       required: true,
//     },
//     { type: "text", name: "city", label: "City", required: true },
//     { type: "text", name: "town", label: "Town / Suburb", required: true },
//     { type: "text", name: "postal_code", label: "Postal Code" },
//     {
//       type: "number",
//       name: "driver_profile_salary",
//       label: "Salary Expectation per Hour ($)",
//       required: true,
//     },
//     {
//       type: "date",
//       name: "driver_profile_date_of_birth",
//       label: "Date of Birth",
//       required: true,
//     },
//     {
//       type: "text",
//       name: "next_of_kin_name",
//       label: "Next of Kin Name",
//       required: true,
//     },
//     {
//       type: "text",
//       name: "next_of_kin_phone_number",
//       label: "Next of Kin Phone Number",
//       required: true,
//     },
//     {
//       type: "file",
//       name: "candidate_image",
//       label: "Candidate Image",
//       required: true,
//       accept: "image/*",
//     },
//     {
//       type: "file",
//       name: "driver_license_front",
//       label: "Driver's License (Front)",
//       required: true,
//       accept: "image/*",
//     },
//     {
//       type: "file",
//       name: "driver_license_back",
//       label: "Driver's License (Back)",
//       required: true,
//       accept: "image/*",
//     },
//     {
//       type: "file",
//       name: "visa_upload",
//       label: "Visa (if applicable)",
//       accept: "image/*,application/pdf",
//     },
//     {
//       type: "file",
//       name: "candidate_cv",
//       label: "CV",
//       accept: ".pdf,.doc,.docx",
//     },
//     {
//       type: "text",
//       name: "kin_name",
//       label: "Kin Name",
//       required: true,
//     },
//     {
//       type: "file",
//       name: "other_documents",
//       label: "Other Documents (multiple allowed)",
//       accept: "image/*,application/pdf",
//       multiple: true,
//     },
//     {
//       type: "radio",
//       name: "own_transport",
//       label: "Own Transport",
//       required: true,
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "basic_ppe",
//       label: "Basic PPE – What do you have?",
//       required: true,
//       options: [
//         "Boots",
//         "Hard hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((x) => ({ label: x, value: x })),
//     },
//   ],
// };

// ---------- Driver Profile ----------
// const driver_profile: Section = {
//   key: "driver_profile",
//   title: "Driver Profile",
//   fields: [
//     {
//       type: "radio",
//       name: "driver_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "driver_license_class",
//       label: "Class of License",
//       required: true,
//       options: [
//         "Class 1",
//         "Class 2",
//         "Class 4",
//         "Class 5",
//         "Class 6",
//         "B-Train",
//         "Semi",
//         "Truck & Trailer",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "driver_experience",
//       label: "Driving Experience / Vehicle Types",
//       options: [
//         "Container / Scully Work",
//         "Swing Lift Driving",
//         "Chilled / Frozen Trucks",
//         "Hiab",
//         "Wheels / Tracks / Rollers",
//         "Forklift Licence",
//         "F Endorsement",
//         "OSH Certificate",
//         "DG Licence",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "driver_industry_experience",
//       label: "Industry Experience",
//       options: ["Tanker", "Metro", "Linehaul", "General Freight"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "radio",
//       name: "driver_years_experience",
//       label: "Years of Experience",
//       options: yearsOptions(5),
//       required: true,
//     },
//     {
//       type: "checkbox",
//       name: "driver_gearbox_experience",
//       label: "Gearbox Experience",
//       options: [
//         "Road Ranger",
//         "Manual",
//         "Auto & Manual",
//         "Truck & Trailer",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "driver_construction_experience",
//       label: "Construction Experience & Certifications",
//       options: [
//         "Civil Construction",
//         "Site Safe",
//         "Construct Safe",
//         "Digger Operator",
//         "Loader Operator",
//         "Articulated Dump Truck",
//         "Roller Operator",
//         "Telehandler",
//         "Hiab / Crane Operator",
//         "Dogman",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "text",
//       name: "driver_work_history_company_1",
//       label: "Work History – Company 1",
//     },
//     {
//       type: "text",
//       name: "driver_work_history_company_2",
//       label: "Work History – Company 2",
//     },
//   ],
// };

// // ---------- Warehouse Profile ----------
// const warehouse_profile: Section = {
//   key: "warehouse_profile",
//   title: "Warehouse Profile",
//   fields: [
//     {
//       type: "radio",
//       name: "wh_years_experience",
//       label: "Years of Experience",
//       options: yearsOptions(5),
//       required: true,
//     },
//     {
//       type: "checkbox",
//       name: "wh_competencies",
//       label: "Competencies in Previous Role",
//       options: [
//         "Can lift 10–20kgs",
//         "Furniture Removal",
//         "Yardman Work",
//         "Wrapping Pallets",
//         "Forklift Work (Unloading & Loading)",
//         "Counterbalance & Reach Experience",
//         "Freight Sorting",
//         "Chiller Work",
//         "Devanning",
//         "Pick Packing",
//         "Loading Vans/Trucks",
//         "Unloading Vans/Trucks",
//         "Delivery Labouring",
//         "Courier Driver – Class 1",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "wh_forklift_license",
//       label: "Forklift Operating License / Certification",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "wh_forklift_endorsements",
//       label: "Endorsements/Certificates",
//       options: ["F Endorsement", "OSH Certificate"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "wh_forklift_types",
//       label: "Forklift Types",
//       options: ["Counterbalance", "Reach"].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "text",
//       name: "wh_years_forklift_experience",
//       label: "Years of Forklift Experience",
//     },
//     {
//       type: "radio",
//       name: "wh_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "radio",
//       name: "iea_physically_fit",
//       label: "Physically fit to perform job duties?",
//       options: YES_NO,
//       required: true,
//     },
//     {
//       type: "text",
//       name: "iea_max_lift",
//       label: "Maximum weight you can safely lift (if Yes)",
//     },
//     {
//       type: "textarea",
//       name: "iea_injury_notes",
//       label: "Injuries or limitations (if No)",
//       rows: 3,
//     },
//   ],
// };

// // ---------- Traffic Management ----------
// const traffic_management: Section = {
//   key: "traffic_management",
//   title: "Traffic Management",
//   fields: [
//     {
//       type: "checkbox",
//       name: "tm_experience",
//       label: "Traffic Management Experience",
//       options: [
//         "Unqualified Traffic Controller (No Experience)",
//         "TTM Worker",
//         "TMO (Practicing / STMS)",
//         "Traffic Management Experience (Qualified)",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- Roller Operator ----------
// const roller_operator_competency: Section = {
//   key: "roller_operator_competency",
//   title: "Roller Operator Competency",
//   fields: [
//     { type: "text", name: "roller_name", label: "Name" },
//     { type: "date", name: "roller_date", label: "Date" },
//     {
//       type: "text",
//       name: "roller_years_on_machine",
//       label: "Years on Machine",
//     },
//     {
//       type: "radio",
//       name: "roller_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "roller_types",
//       label: "Roller Types / Sizes",
//       options: [
//         "Single Drum",
//         "Double Drum",
//         "3 Point Static",
//         "Pneumatic Tyre",
//         "0–4 Ton (Bomag)",
//         "4–8 Ton",
//         "8–16 Ton",
//         "16–20 Ton",
//         "20 Ton +",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "roller_drum_types",
//       label: "Drum Types",
//       options: [
//         "Smooth Drum",
//         "Pad Foot",
//         "Multi Wheel",
//         "Remote Operated",
//         "Dual Steer",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "roller_makes",
//       label: "Vehicle Manufacturers",
//       options: ["CAT", "Dynapac", "Bomag", "Hamm", "Other"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "roller_knowledge",
//       label: "Knowledge & Experience",
//       options: [
//         "Bulk Earthworks",
//         "Static Roll to Set Lift Height",
//         "Vibe Roll to Set Lift Height",
//         "Use Pad Foot to Break Rock",
//         "Understands Use of Water",
//         "Understands Compaction Requirements",
//         "Chip Seal Finishing",
//         "Pavement Preparation M4",
//         "Asphalt Finishing",
//         "Pavement Repairs",
//         "Cycleways / Footpaths",
//         "Can Roll Within Curb Lines",
//         "Cross-Sectional Drawings",
//         "Operate 400kg Plate Compactor",
//         "Operate Remote-Controlled Drum Roller",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "roller_sop",
//       label: "Safe Operating Practices",
//       options: [
//         "Set up Plant Operating Zone",
//         "Permits to Dig / Penetrate",
//         "Safe Operating Procedures",
//         "Pre-Start on Machine",
//         "Exclusion Zones",
//         "Shoring Installation",
//         "Bench Excavations (SWMS)",
//         "Vehicle Movement Plan",
//         "Service Plan with Surveyor",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "roller_specialised",
//       label: "Specialised Techniques",
//       options: [
//         "Overlap Passes",
//         "Live Edge Rolling 45º",
//         "Cross Lock Rolling",
//         "Working on Gradient",
//         "Use of MDNN / Nuke",
//         "Use of Clegg",
//         "Compaction QA",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- Dump Truck ----------
// const dump_truck_operator_competency: Section = {
//   key: "dump_truck_operator_competency",
//   title: "Dump Truck Operator Competency",
//   fields: [
//     { type: "text", name: "dump_name", label: "Name" },
//     { type: "date", name: "dump_date", label: "Date" },
//     { type: "text", name: "dump_years_on_trucks", label: "Years on Trucks" },
//     {
//       type: "radio",
//       name: "dump_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "dump_types",
//       label: "Dumper Types",
//       options: [
//         "Articulated Dump Truck (ADT)",
//         "Front Dumper / Tipper",
//         "Swivel Dumper",
//         "Push Out Dumper",
//         "Trailered Dumper",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "dump_sizes",
//       label: "Vehicle Size / Tonnes",
//       options: ["10–20 Ton", "20–30 Ton", "30–40 Ton", "40 Ton+ (Mining)"].map(
//         (s) => ({ label: s, value: s })
//       ),
//     },
//     {
//       type: "checkbox",
//       name: "dump_makes",
//       label: "Manufacturers",
//       options: [
//         "Hydrema",
//         "Moxy",
//         "Volvo",
//         "Komatsu",
//         "Terex",
//         "Bell",
//         "CAT",
//         "Doosan / Develon",
//         "Liebherr",
//         "John Deere",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "dump_knowledge",
//       label: "Knowledge & Experience",
//       options: [
//         "Bulk Earthworks",
//         "Place / Spread Material to Height",
//         "Work in Wet Conditions",
//         "Long Distance Reverse",
//         "Tip on Steep Gradient",
//         "Travel Up / Down Gradient",
//         "Reverse Using Spotter / MPC",
//         "Reverse with Mirrors / Camera",
//         "Reverse to Live Edge",
//         "Reverse Trailer with Mirrors / Camera",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "dump_site_mgmt",
//       label: "Stockpile & Site Management",
//       options: [
//         "Load to Stockpile",
//         "Ramp on Stockpile",
//         "Maintain Communication",
//         "Vehicle Movement Plan (VMP)",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "dump_env",
//       label: "Construction & Environmental Works",
//       options: [
//         "SRP Construction",
//         "DB Construction",
//         "Environmental Works",
//         "Build Bunds for Water Control",
//         "Silt Fence Trenching",
//         "Muck Outs",
//         "Stream Diversions",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "dump_sop",
//       label: "Safe Operating Practices",
//       options: [
//         "Plant Operating Zone",
//         "Flag Wide / Over-Dim Load",
//         "Pre-Start on Machine",
//         "Exclusion Zones",
//         "Secure Loads / Restraints",
//         "Tier Weights & GVMs",
//         "Work with Load Pilot",
//         "Understand Load Scales",
//         "Load Distribution",
//         "Work Near Bench Excavations",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- Digger / Excavator ----------
// const digger_excavator_operator_competency: Section = {
//   key: "digger_excavator_operator_competency",
//   title: "Digger / Excavator Operator Competency",
//   fields: [
//     { type: "text", name: "digger_name", label: "Name" },
//     { type: "date", name: "digger_date", label: "Date" },
//     {
//       type: "text",
//       name: "digger_years_on_machine",
//       label: "Years on Machine",
//     },
//     {
//       type: "radio",
//       name: "digger_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "digger_types",
//       label: "Digger Types / Attachments",
//       options: [
//         "Tracked Digger",
//         "Wheeled Digger",
//         "Spider Digger",
//         "Back Hoe",
//         "Rock Bucket",
//         "Grading Bucket",
//         "Rip Pick",
//         "Grading Beam",
//         "Auger Attachment",
//         "Plate Compactor",
//         "Grapple Attachment",
//         "Long Reach",
//         "Breaker / Hammer",
//         "Tilt Rotator",
//         "Thumb Hi Rail",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "digger_size",
//       label: "Machine Size",
//       options: ["0–10 Ton", "10–20 Ton", "20–35 Ton", "35–70 Ton"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "digger_knowledge",
//       label: "Knowledge & Experience",
//       options: [
//         "Bulk Earthworks",
//         "Place / Spread Material",
//         "Load Dumpers",
//         "Load Road Truck & Trailers",
//         "Cut Batters",
//         "Grade Materials / Chase Layers",
//         "Stockpile Management",
//         "Build Ramp to Work from Stockpile",
//         "Receive & Pull Up Materials",
//         "Trenching / Back Filling",
//         "Maintain Trench Height",
//         "Cross-Sectional Drawings",
//         "Plant Operating Zone",
//         "Permits to Dig / Penetrate",
//         "Safe Operating Procedures",
//         "Sling Loads from Digger",
//         "Shoring Installation",
//         "Bench Excavations (SWMS)",
//         "Vehicle Movement Plan",
//         "Service Plan with Surveyor",
//         "SRP Construction",
//         "DB Construction",
//         "Environmental Works",
//         "Build Bunds / Silt Fence Trenching / Stream Diversions",
//         "Drainage, Swales, Culverts, Pads, Foundations – within 20mm of Design",
//         "Coordinate Surveyor Set Out, Topcon / Leica / Trimble / GPS",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- Commercial / Residential Construction ----------
// const commercial_residential_construction_competency: Section = {
//   key: "commercial_residential_construction_competency",
//   title: "Commercial / Residential Construction Competency",
//   fields: [
//     {
//       type: "text",
//       name: "construction_form_name",
//       label: "Form Name / Position",
//     },
//     { type: "date", name: "construction_form_date", label: "Date" },
//     {
//       type: "text",
//       name: "construction_years_in_trade",
//       label: "Years in Trade",
//     },
//     {
//       type: "radio",
//       name: "construction_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "construction_tools",
//       label: "Tools / Competency",
//       options: [
//         "Electric Drill",
//         "Impact Driver",
//         "Hammer / Breaker Drill",
//         "Belt Sander",
//         "Angle Grinder",
//         "Circular / Skill Saw",
//         "Drop Saw",
//         "Drill Press",
//         "Bench / Table Saw",
//         "Bench Grinder",
//         "Nail Gun",
//         "Planer / Router",
//         "Sabre Saw",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "construction_experience",
//       label: "Construction Experience",
//       options: [
//         "Foundation / Excavation Set Out",
//         "Pile Foundations",
//         "Concrete Block / Slab",
//         "Underpinning",
//         "Formwork Systems",
//         "Steel Fixing / Reinforcing",
//         "Steel Mesh Installation",
//         "Rebar Fixing / Bending / Caging",
//         "Precast Panel Preparation",
//         "Metal Framing / Rondo / Suspended Framing",
//         "Timber Framing",
//         "Ceiling Systems",
//         "Longrun / Colour Steel / Zincalume",
//         "Roofing / Membranes / Flashing",
//         "Weatherboard / Timber / Linear / Battens / Flashings",
//         "Exteriors & Cladding",
//         "Sheet Panel Systems",
//         "Window Installation",
//         "Fascia / Soffits",
//         "Gib Board Systems / Skirtings / Architraves / Scotia",
//         "Interiors & Linings / Veneer / Plywood / Door Hanging / Fire Door Installation",
//         "Security Doors / Lock / Hinges / Door Handles",
//         "Concrete Slabs / Placing & Finishing",
//         "Commercial / Residential Carpentry",
//         "Interior / Joinery Carpentry",
//         "Framing Carpentry",
//         "Precast Carpentry",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- FOH Hospitality ----------
// const front_of_house_hospitality: Section = {
//   key: "front_of_house_hospitality",
//   title: "Front of House (Hospitality)",
//   fields: [
//     { type: "text", name: "foh_form_name", label: "Form Name / Position" },
//     { type: "date", name: "foh_form_date", label: "Date" },
//     { type: "text", name: "foh_years_in_trade", label: "Years in Trade" },
//     {
//       type: "radio",
//       name: "foh_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "checkbox",
//       name: "foh_uniform",
//       label: "Uniform Requirements (All FOH Roles)",
//       options: [
//         "Black dress pants",
//         "Black button-up shirt",
//         "Black closed toe shoes",
//         "Hair tied up and back",
//         "Facial hair trimmed and tidy",
//         "Offensive tattoos covered",
//         "Facial piercings removed (if possible)",
//         "No low-hanging earrings or bracelets",
//         "Good personal hygiene",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "text",
//       name: "barista_how_long",
//       label: "Barista – How long making coffee?",
//     },
//     {
//       type: "text",
//       name: "barista_volume",
//       label: "Barista – Coffees per hour/day?",
//     },
//     {
//       type: "text",
//       name: "barista_env",
//       label: "Barista – Environments worked (Cafe / Coffee Cart)",
//     },
//     {
//       type: "radio",
//       name: "barista_coffee_art",
//       label: "Barista – Coffee art",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "barista_grinder",
//       label: "Barista – Manage grinder",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "barista_pos",
//       label: "Barista – POS service",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "bar_staff_env",
//       label:
//         "Bar Staff – Environments (Nightclub / Pub / Gastro Bar / Restaurant / Cafe / Events)",
//     },
//     {
//       type: "radio",
//       name: "bar_staff_cocktail",
//       label: "Cocktail knowledge",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "bar_staff_licensing",
//       label: "Understands licensing laws",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "bar_staff_tools",
//       label: "Experience using",
//       options: ["Taps", "Speed pourers", "Nip pourers"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "radio",
//       name: "bar_staff_pos",
//       label: "POS service",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "duty_manager_cert_no",
//       label: "Duty Manager – Current Manager’s Certificate / Number",
//     },
//     {
//       type: "text",
//       name: "duty_manager_license_held_for",
//       label: "Duty Manager – License held for",
//     },
//     {
//       type: "text",
//       name: "duty_manager_work_history",
//       label: "Duty Manager – Work history",
//     },
//     {
//       type: "radio",
//       name: "duty_manager_licensing",
//       label: "Understands liquor licensing laws",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "restaurant_work_history",
//       label: "Restaurant Service – Work history & duration",
//     },
//     {
//       type: "radio",
//       name: "restaurant_silver_service",
//       label: "Restaurant – Silver service",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "restaurant_tables",
//       label: "Restaurant – # tables managed per section",
//     },
//     {
//       type: "radio",
//       name: "restaurant_wine_service",
//       label: "Wine service experience",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "cafe_can_make_coffee",
//       label: "Cafe Staff – Can make coffee?",
//       options: YES_NO,
//     },
//     { type: "text", name: "cafe_roles", label: "Cafe Staff – Roles covered" },
//     {
//       type: "radio",
//       name: "cafe_food_prep",
//       label: "Cafe Staff – Food prep/kitchen work?",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "event_work_history",
//       label: "Event Staff – Work history & employer",
//     },
//     { type: "text", name: "event_roles", label: "Event Staff – Roles covered" },
//   ],
// };

// // ---------- BOH Hospitality ----------
// const back_of_house_hospitality_catering: Section = {
//   key: "back_of_house_hospitality_catering",
//   title: "Back of House (Hospitality & Catering)",
//   fields: [
//     {
//       type: "radio",
//       name: "boh_competency_level",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     { type: "text", name: "chef_years", label: "Chef – Years as a chef" },
//     {
//       type: "text",
//       name: "chef_qualified",
//       label: "Chef – Qualified or self-taught?",
//     },
//     { type: "text", name: "chef_work_history", label: "Chef – Work history" },
//     {
//       type: "text",
//       name: "chef_styles",
//       label:
//         "Chef – Styles managed (Restaurant / Rest Home / Bulk Cooking / Cafe)",
//     },
//     {
//       type: "text",
//       name: "chef_dietary",
//       label: "Chef – Understand dietary needs? (Explain)",
//     },
//     {
//       type: "checkbox",
//       name: "chef_uniform",
//       label: "Chef – Uniform",
//       options: [
//         "Chef Jacket",
//         "Buttons",
//         "Chef Pants",
//         "Neckerchief",
//         "Headwear",
//         "Closed-toe footwear",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "radio",
//       name: "chef_own_knives",
//       label: "Chef – Own knives?",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "chef_sole_charge",
//       label: "Chef – Can work sole charge?",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "chef_happy_dishes",
//       label: "Chef – Happy to do dishes?",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "catering_experience",
//       label: "Catering Assistant – Experience & employer",
//     },
//     {
//       type: "radio",
//       name: "catering_food_prep",
//       label: "Food prep experience",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "catering_cooked_for_service",
//       label: "Cooked food for service",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "catering_manage_section",
//       label: "Can manage a section?",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "catering_happy_dishes",
//       label: "Happy doing dishes?",
//       options: YES_NO,
//     },
//     {
//       type: "radio",
//       name: "kh_experienced",
//       label: "Kitchen Hand / Porter – Experienced?",
//       options: YES_NO,
//     },
//     {
//       type: "text",
//       name: "kh_work_history",
//       label: "Kitchen Hand / Porter – Work history",
//     },
//     {
//       type: "radio",
//       name: "kh_understands_role",
//       label: "Understands Kitchen Hand requirements?",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "boh_uniform",
//       label: "Uniform for Back of House",
//       options: [
//         "Black pants",
//         "Black T-shirt / Polo top (no logos/rips)",
//         "Clean black closed-toe shoes",
//         "Trimmed facial hair",
//         "Hair tied back",
//         "Personal hygiene maintained",
//       ].map((s) => ({ label: s, value: s })),
//     },
//   ],
// };

// // ---------- Welder & Fabricator ----------
// const welder_fabricator_competency: Section = {
//   key: "welder_fabricator_competency",
//   title: "Welder & Fabricator Competency",
//   fields: [
//     {
//       type: "checkbox",
//       name: "welder_technical",
//       label: "Technical Skills",
//       options: [
//         "Welding processes (MIG, TIG, etc.)",
//         "Blueprint and technical drawing reading",
//         "Metal fabrication (cutting, shaping, assembly)",
//         "Material knowledge (Steel, Aluminum, etc.)",
//         "Tool operation (grinders, drills)",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "welder_safety",
//       label: "Safety & Quality",
//       options: [
//         "Adherence to safety protocols & PPE use",
//         "Quality control & weld inspection",
//         "Troubleshooting & problem-solving",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "welder_soft_skills",
//       label: "Soft Skills",
//       options: [
//         "Attention to detail & precision",
//         "Physical stamina",
//         "Effective team communication",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "welder_own_transport",
//       label: "Own Transport",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "welder_ppe",
//       label: "Basic PPE – What do you have?",
//       options: [
//         "Boots",
//         "Hard Hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "welder_competency",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "text",
//       name: "welder_places_done",
//       label: "Name two places you have performed the above",
//     },
//   ],
// };

// // ---------- CNC Machine Operator ----------
// const cnc_machine_operator_competency: Section = {
//   key: "cnc_machine_operator_competency",
//   title: "CNC Machine Operator Competency",
//   fields: [
//     {
//       type: "checkbox",
//       name: "cnc_technical",
//       label: "Technical Skills",
//       options: [
//         "Machine Setup and Operation",
//         "Basic G-code and M-code Programming",
//         "Blueprint and Specification Reading",
//         "Use of Precision Measuring Tools (Calipers, Micrometers)",
//         "Tooling Selection",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "cnc_safety",
//       label: "Safety & Quality",
//       options: [
//         "Adherence to Machine Safety Procedures",
//         "Quality Control and In-process Inspections",
//         "Routine Machine Maintenance and Troubleshooting",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "cnc_soft_skills",
//       label: "Soft Skills",
//       options: [
//         "Attention to Detail and Precision",
//         "Problem-Solving",
//         "Efficient Time Management",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "cnc_own_transport",
//       label: "Own Transport",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "cnc_ppe",
//       label: "Basic PPE – What do you have?",
//       options: [
//         "Boots",
//         "Hard Hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "cnc_competency",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "text",
//       name: "cnc_places_done",
//       label: "Name two places you have performed the above",
//     },
//   ],
// };

// // ---------- Drain Layer ----------
// const drain_layer_labourer: Section = {
//   key: "drain_layer_labourer",
//   title: "Drain Layer Labourer (Skilled & Qualified)",
//   fields: [
//     {
//       type: "checkbox",
//       name: "drain_core_duties",
//       label: "Core Duties",
//       options: [
//         "Digging trenches and holes (manually and with machinery)",
//         "Moving and transporting materials (pipes, gravel, soil)",
//         "Assisting with the placement and alignment of pipes",
//         "Sealing joints and backfilling trenches",
//         "Maintaining and cleaning tools and equipment",
//         "Following directions from the drain layer or foreman",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "drain_knowledge",
//       label: "Essential Knowledge",
//       options: [
//         "Basic understanding of drainage principles",
//         "Awareness of common materials (PVC, concrete)",
//         "Recognition of proper pipe gradients and angles",
//         "Knowledge of basic construction and safety terms",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "drain_safety",
//       label: "Safety and Regulations",
//       options: [
//         "Strict adherence to site safety rules",
//         "Correct use of PPE",
//         "Knowledge of trenching and excavation safety (e.g., shoring)",
//         "Awareness of underground utilities",
//         "Hazard identification and reporting",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "drain_soft_skills",
//       label: "Physical and Soft Skills",
//       options: [
//         "Physical fitness and strength",
//         "Stamina for long hours and weather",
//         "Strong communication and teamwork",
//         "Problem-solving and adaptability",
//         "Punctuality and reliability",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "drain_own_transport",
//       label: "Own Transport",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "drain_ppe",
//       label: "Basic PPE – What do you have?",
//       options: [
//         "Boots",
//         "Hard Hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "drain_competency",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "text",
//       name: "drain_places_done",
//       label: "Name two places you have performed the above",
//     },
//   ],
// };

// // ---------- Concrete Skilled Labour ----------
// const concrete_skilled_labour: Section = {
//   key: "concrete_skilled_labour",
//   title: "Concrete Skilled Labour Competency",
//   fields: [
//     { type: "text", name: "concrete_name", label: "Name" },
//     { type: "date", name: "concrete_date", label: "Date" },
//     {
//       type: "checkbox",
//       name: "concrete_knowledge",
//       label: "Knowledge",
//       options: [
//         "Knows types of concrete",
//         "Understands curing and admixtures",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_prep_formwork",
//       label: "Preparation & Formwork",
//       options: [
//         "Sets up forms correctly",
//         "Places and ties reinforcement properly",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_mixing_pouring",
//       label: "Mixing & Pouring",
//       options: [
//         "Mixes and pours concrete correctly",
//         "Uses correct water-cement ratio",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_finishing",
//       label: "Finishing",
//       options: [
//         "Applies floated/trowelled finish",
//         "Produces non-slip broom finish",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_tools",
//       label: "Tools & Equipment",
//       options: ["Uses and maintains tools safely"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_hs",
//       label: "Health & Safety",
//       options: ["Wears PPE", "Follows safe work practices"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "concrete_quality",
//       label: "Quality",
//       options: ["Identifies and corrects defects"].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     { type: "text", name: "concrete_comments", label: "Comments" },
//     {
//       type: "radio",
//       name: "concrete_own_transport",
//       label: "Own Transport",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "concrete_ppe",
//       label: "Basic PPE – What do you have?",
//       options: [
//         "Boots",
//         "Hard Hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "concrete_competency",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "text",
//       name: "concrete_places_done",
//       label: "Name two places you have performed the above",
//     },
//   ],
// };

// // ---------- Cleaner ----------
// const cleaner_competency: Section = {
//   key: "cleaner_competency",
//   title: "Cleaner Competency",
//   fields: [
//     { type: "text", name: "cleaner_name", label: "Name" },
//     {
//       type: "checkbox",
//       name: "cleaner_knowledge",
//       label: "Knowledge",
//       options: [
//         "Knows cleaning products and safe use",
//         "Understands cleaning procedures for different surfaces",
//         "Follows hygiene and infection control practices",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "cleaner_techniques",
//       label: "Cleaning Techniques",
//       options: [
//         "Sweeps, vacuums, and mops floors correctly",
//         "Cleans and sanitizes bathrooms and kitchens",
//         "Dusts and wipes surfaces properly",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "cleaner_waste",
//       label: "Waste Management",
//       options: [
//         "Collects and disposes of rubbish correctly",
//         "Segregates recyclables and waste",
//         "Maintains cleaning equipment and storage",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "checkbox",
//       name: "cleaner_hs",
//       label: "Health & Safety",
//       options: [
//         "Wears appropriate PPE",
//         "Handles chemicals safely",
//         "Reports hazards and unsafe conditions",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "checkbox",
//       name: "cleaner_efficiency",
//       label: "Efficiency & Reliability",
//       options: [
//         "Completes tasks on time",
//         "Follows schedules consistently",
//         "Works independently with minimal supervision",
//       ].map((s) => ({
//         label: s,
//         value: s,
//       })),
//     },
//     {
//       type: "radio",
//       name: "cleaner_own_transport",
//       label: "Own Transport",
//       options: YES_NO,
//     },
//     {
//       type: "checkbox",
//       name: "cleaner_ppe",
//       label: "Basic PPE – What do you have?",
//       options: [
//         "Boots",
//         "Hard Hat",
//         "Earmuffs",
//         "Gloves",
//         "Glasses",
//         "High Viz",
//       ].map((s) => ({ label: s, value: s })),
//     },
//     {
//       type: "radio",
//       name: "cleaner_competency",
//       label: "Competency (A0–A4)",
//       options: A0A4Scale,
//     },
//     {
//       type: "text",
//       name: "cleaner_places_done",
//       label: "Name two places you have performed the above",
//     },
//   ],
// };

// Export full preset map
export const SECTION_PRESETS: Record<string, Section> = {
  // candidate_details,
  // driver_profile,
  // warehouse_profile,
  // traffic_management,
  // roller_operator_competency,
  // dump_truck_operator_competency,
  // digger_excavator_operator_competency,
  // commercial_residential_construction_competency,
  // front_of_house_hospitality,
  // back_of_house_hospitality_catering,
  // welder_fabricator_competency,
  // cnc_machine_operator_competency,
  // drain_layer_labourer,
  // concrete_skilled_labour,
  // cleaner_competency,
};

// Legacy aliases (old keys → new keys)
export const LEGACY_SECTION_ALIASES: Record<string, string> = {
  drive_profile: "driver_profile",
  builders_profile: "commercial_residential_construction_competency",
  wheels_tracks_and_rollers_profile: "driver_profile",
};

// Build default schema (always include identity first; then selected order)
export function buildDefaultSchema(selectedRaw: string[]): Section[] {
  const seen = new Set<string>();
  const order: string[] = [];

  // identity always first
  order.push("candidate_details");
  seen.add("candidate_details");

  selectedRaw.forEach((k) => {
    const norm = LEGACY_SECTION_ALIASES[k] ?? k;
    if (SECTION_PRESETS[norm] && !seen.has(norm)) {
      order.push(norm);
      seen.add(norm);
    }
  });

  // deep clone to avoid shared refs - filter out any undefined sections
  return order
    .filter((k) => SECTION_PRESETS[k] !== undefined)
    .map((k) => JSON.parse(JSON.stringify(SECTION_PRESETS[k])));
}

export type FormSchema = Section[];
export function injectPresetsNow(map: Record<string, Section>): void {
  Object.assign(SECTION_PRESETS, map);
}
export async function savePresetSectionSchema(key: string, fields: SectionField[]): Promise<boolean> {
  try {
    const base = import.meta.env.VITE_BACKEND_URL + "/api";
    const r = await fetch(`${base}/new-candidate-profile/schema/${encodeURIComponent(key)}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ schema: fields }),
    });
    if (!r.ok) return false;
    const curr = SECTION_PRESETS[key];
    if (curr) curr.fields = JSON.parse(JSON.stringify(fields));
    return true;
  } catch {
    return false;
  }
}
export async function deletePresetSection(key: string): Promise<boolean> {
  try {
    const base = import.meta.env.VITE_BACKEND_URL + "/api";
    const r = await fetch(`${base}/new-candidate-profile/schema/${encodeURIComponent(key)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: { 'Accept': 'application/json' },
    });
    if (!r.ok) return false;
    delete (SECTION_PRESETS as any)[key];
    return true;
  } catch {
    return false;
  }
}
export async function loadAndInjectPresets(): Promise<void> {
  try {
    const base = import.meta.env.VITE_BACKEND_URL + "/api";
    const url = `${base}/new-candidate-profile/get-default-schema?_t=${Date.now()}`;
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: { 'Accept': 'application/json' }
    });
    if (res.status === 304) {
      const refetch = await fetch(`${base}/new-candidate-profile/get-default-schema?_t=${Date.now()}&r=1`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      if (refetch.ok) {
        const json2 = await refetch.json();
        const rows2 = Array.isArray(json2?.data) ? json2.data : [];
        const map2: Record<string, Section> = {};
        for (const r of rows2 as any[]) {
          const key = typeof r?.sections === 'string' ? r.sections : '';
          if (!key) continue;
          const title = key.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
          let fields: SectionField[] = [];
          try {
            fields = Array.isArray(r?.schema)
              ? (r.schema as SectionField[])
              : typeof r?.schema === 'string'
                ? (JSON.parse(r.schema) as SectionField[])
                : Array.isArray((r as any)?.fields)
                  ? ((r as any).fields as SectionField[])
                  : [];
          } catch { }
          map2[key] = { key, title, fields };
        }
        injectPresetsNow(map2);
        return;
      }
    }
    const json = await res.json();
    const rows = Array.isArray(json?.data) ? json.data : [];
    const map: Record<string, Section> = {};
    for (const r of rows as any[]) {
      const key = typeof r?.sections === 'string' ? r.sections : '';
      if (!key) continue;
      const title = key.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
      let fields: SectionField[] = [];
      try {
        fields = Array.isArray(r?.schema)
          ? (r.schema as SectionField[])
          : typeof r?.schema === 'string'
            ? (JSON.parse(r.schema) as SectionField[])
            : Array.isArray((r as any)?.fields)
              ? ((r as any).fields as SectionField[])
              : [];
      } catch { }
      map[key] = { key, title, fields };
    }
    injectPresetsNow(map);
  } catch { }
}

void loadAndInjectPresets();