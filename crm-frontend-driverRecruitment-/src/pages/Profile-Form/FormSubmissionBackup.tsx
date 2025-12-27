import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useEffect, useMemo, useState } from "react";
import AccordionDropdown from "../../components/common/AccordionDropdown";
import LoadingSpinner from "../../components/ui/loader/spinner";
import {
  fetchSingleForm,
  submitForm,
} from "../../redux/features/profile-form/slice";

// -------------------------------------------------------------
// 1) Schema-first renderer so we can cover ALL roles/competencies
//    from the spec doc without hard-coding each markup block.
//    You can add/rename fields from the schema below only.
// -------------------------------------------------------------

type Option = { label: string; value: string };
type BaseField = {
  name: string;
  label?: string;
  required?: boolean;
  help?: string;
};

type TextField = BaseField & {
  type: "text" | "email" | "tel" | "date" | "number";
};

type TextAreaField = BaseField & { type: "textarea"; rows?: number };

type FileField = BaseField & {
  type: "file";
  accept?: string;
  multiple?: boolean;
};

type RadioField = BaseField & { type: "radio"; options: Option[] };

type CheckboxField = BaseField & { type: "checkbox"; options: Option[] };

type SectionField =
  | TextField
  | TextAreaField
  | FileField
  | RadioField
  | CheckboxField;

type Section = {
  key: string;
  title: string;
  inSpec: boolean; // toggle visibility via currentForm.sections or spec gate
  fields: SectionField[];
};

// Shorthand helpers
const yearsOptions = (n: number = 5): Option[] => {
  const opts: Option[] = [];
  for (let i = 1; i < n; i++)
    opts.push({ label: `${i} Year${i === 1 ? "" : "s"}`, value: String(i) });
  opts.push({ label: `${n}+ Years`, value: `${n}+` });
  return opts;
};

const A0A4Scale: Option[] = [
  { label: "A0 – Unfamiliar / Untested", value: "A0" },
  { label: "A1 – Entry Level – Minimal competency", value: "A1" },
  { label: "A2 – Trainee – May require supervision", value: "A2" },
  { label: "A3 – Competent – Skilled & capable", value: "A3" },
  { label: "A4 – Expert – Can interpret plans & lead a crew", value: "A4" },
];

const YES_NO: Option[] = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];

// -------------------------------------------------------------
// 2) SPEC-DERIVED SECTIONS (covering the uploaded doc)
//    NB: Field names are snake_cased and namespaced per section
// -------------------------------------------------------------

const SECTIONS: Section[] = [
  // ——— Candidate & Identity ———
  {
    key: "identity",
    title: "Candidate Details",
    inSpec: true,
    fields: [
      { type: "text", name: "first_name", label: "First Name", required: true },
      { type: "text", name: "middle_name", label: "Middle Name" },
      { type: "text", name: "last_name", label: "Last Name", required: true },
      { type: "tel", name: "phone_number", label: "Phone Number" },
      { type: "email", name: "driver_profile_email", label: "Email" },
      {
        type: "text",
        name: "street_address",
        label: "Street Address",
        required: true,
      },
      { type: "text", name: "city", label: "City", required: true },
      { type: "text", name: "town", label: "Town / Suburb", required: true },
      { type: "text", name: "postal_code", label: "Postal Code" },
      {
        type: "number",
        name: "driver_profile_salary",
        label: "Salary Expectation per Hour ($)",
        required: true,
      },
      {
        type: "date",
        name: "driver_profile_date_of_birth",
        label: "Date of Birth",
        required: true,
      },
      {
        type: "file",
        name: "candidate_image",
        label: "Candidate Image",
        required: true,
        accept: "image/*",
      },
      {
        type: "file",
        name: "driver_license_front",
        label: "Driver's License (Front)",
        required: true,
        accept: "image/*",
      },
      {
        type: "file",
        name: "driver_license_back",
        label: "Driver's License (Back)",
        required: true,
        accept: "image/*",
      },
      {
        type: "file",
        name: "visa_upload",
        label: "Visa (if applicable)",
        accept: "image/*,application/pdf",
      },
      {
        type: "file",
        name: "candidate_cv",
        label: "CV",
        accept: ".pdf,.doc,.docx",
      },
      {
        type: "file",
        name: "passport_or_birth_cert",
        label: "Passport or Birth Certificate",
        accept: "image/*,application/pdf",
      },
      {
        type: "file",
        name: "other_documents",
        label: "Other Documents (multiple allowed)",
        accept: "image/*,application/pdf",
        multiple: true,
      },
      {
        type: "radio",
        name: "own_transport",
        label: "Own Transport",
        required: true,
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "basic_ppe",
        label: "Basic PPE – What do you have?",
        required: true,
        options: [
          "Boots",
          "Hard hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((x) => ({ label: x, value: x })),
      },
    ],
  },

  // ——— Driver Profile (expanded) ———
  {
    key: "driver_profile",
    title: "Driver Profile",
    inSpec: true,
    fields: [
      {
        type: "radio",
        name: "driver_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "driver_license_class",
        label: "Class of License",
        required: true,
        options: [
          "Class 1",
          "Class 2",
          "Class 4",
          "Class 5",
          "Class 6",
          "B-Train",
          "Semi",
          "Truck & Trailer",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "driver_experience",
        label: "Driving Experience / Vehicle Types",
        options: [
          "Container / Scully Work",
          "Swing Lift Driving",
          "Chilled / Frozen Trucks",
          "Hiab",
          "Wheels / Tracks / Rollers", // ✅ per doc
          "Forklift Licence",
          "F Endorsement",
          "OSH Certificate",
          "DG Licence",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "driver_industry_experience",
        label: "Industry Experience",
        options: ["Tanker", "Metro", "Linehaul", "General Freight"].map(
          (s) => ({ label: s, value: s })
        ),
      },
      {
        type: "radio",
        name: "driver_years_experience",
        label: "Years of Experience",
        options: yearsOptions(5),
        required: true,
      },
      {
        type: "checkbox",
        name: "driver_gearbox_experience",
        label: "Gearbox Experience",
        options: ["Road Ranger", "Manual", "Auto & Manual", "Truck & Trailer"] // ✅ add this
          .map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "driver_construction_experience",
        label: "Construction Experience & Certifications",
        options: [
          "Civil Construction",
          "Site Safe",
          "Construct Safe",
          "Digger Operator",
          "Loader Operator",
          "Articulated Dump Truck",
          "Roller Operator",
          "Telehandler",
          "Hiab / Crane Operator",
          "Dogman",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "text",
        name: "driver_work_history_company_1",
        label: "Work History – Company 1",
      },
      {
        type: "text",
        name: "driver_work_history_company_2",
        label: "Work History – Company 2",
      },
    ],
  },

  // ——— Warehouse Profile ———
  {
    key: "warehouse_profile",
    title: "Warehouse Profile",
    inSpec: true,
    fields: [
      {
        type: "radio",
        name: "wh_years_experience",
        label: "Years of Experience",
        options: yearsOptions(5),
        required: true,
      },
      {
        type: "checkbox",
        name: "wh_competencies",
        label: "Competencies in Previous Role",
        options: [
          "Can lift 10–20kgs",
          "Furniture Removal",
          "Yardman Work",
          "Wrapping Pallets",
          "Forklift Work (Unloading & Loading)",
          "Counterbalance & Reach Experience",
          "Freight Sorting",
          "Chiller Work",
          "Devanning",
          "Pick Packing",
          "Loading Vans/Trucks",
          "Unloading Vans/Trucks",
          "Delivery Labouring",
          "Courier Driver – Class 1",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "wh_forklift_license",
        label: "Forklift Operating License / Certification",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "wh_forklift_endorsements",
        label: "Endorsements/Certificates",
        options: ["F Endorsement", "OSH Certificate"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "checkbox",
        name: "wh_forklift_types",
        label: "Forklift Types",
        options: ["Counterbalance", "Reach"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "text",
        name: "wh_years_forklift_experience",
        label: "Years of Forklift Experience",
      },
      {
        type: "radio",
        name: "wh_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      // Physically fit branch captured in UI logic
      {
        type: "radio",
        name: "iea_physically_fit",
        label: "Physically fit to perform job duties?",
        options: YES_NO,
        required: true,
      },
      {
        type: "text",
        name: "iea_max_lift",
        label: "Maximum weight you can safely lift (if Yes)",
      },
      {
        type: "textarea",
        name: "iea_injury_notes",
        label: "Injuries or limitations (if No)",
        rows: 3,
      },
    ],
  },

  // ——— Traffic Management ———
  {
    key: "traffic_management",
    title: "Traffic Management",
    inSpec: true,
    fields: [
      {
        type: "checkbox",
        name: "tm_experience",
        label: "Traffic Management Experience",
        options: [
          "Unqualified Traffic Controller (No Experience)",
          "TTM Worker",
          "TMO (Practicing / STMS)",
          "Traffic Management Experience (Qualified)",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },

  // ——— Machinery / Civil competency forms ———
  {
    key: "roller_operator",
    title: "Roller Operator Competency",
    inSpec: true,
    fields: [
      { type: "text", name: "roller_name", label: "Name" },
      { type: "date", name: "roller_date", label: "Date" },
      {
        type: "text",
        name: "roller_years_on_machine",
        label: "Years on Machine",
      },
      {
        type: "radio",
        name: "roller_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "roller_types",
        label: "Roller Types / Sizes",
        options: [
          "Single Drum",
          "Double Drum",
          "3 Point Static",
          "Pneumatic Tyre",
          "0–4 Ton (Bomag)",
          "4–8 Ton",
          "8–16 Ton",
          "16–20 Ton",
          "20 Ton +",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "roller_drum_types",
        label: "Drum Types",
        options: [
          "Smooth Drum",
          "Pad Foot",
          "Multi Wheel",
          "Remote Operated",
          "Dual Steer",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "roller_makes",
        label: "Vehicle Manufacturers",
        options: ["CAT", "Dynapac", "Bomag", "Hamm", "Other"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "checkbox",
        name: "roller_knowledge",
        label: "Knowledge & Experience",
        options: [
          "Bulk Earthworks",
          "Static Roll to Set Lift Height",
          "Vibe Roll to Set Lift Height",
          "Use Pad Foot to Break Rock",
          "Understands Use of Water",
          "Understands Compaction Requirements",
          "Chip Seal Finishing",
          "Pavement Preparation M4",
          "Asphalt Finishing",
          "Pavement Repairs",
          "Cycleways / Footpaths",
          "Can Roll Within Curb Lines",
          "Cross-Sectional Drawings",
          "Operate 400kg Plate Compactor",
          "Operate Remote-Controlled Drum Roller",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "roller_sop",
        label: "Safe Operating Practices",
        options: [
          "Set up Plant Operating Zone",
          "Permits to Dig / Penetrate",
          "Safe Operating Procedures",
          "Pre-Start on Machine",
          "Exclusion Zones",
          "Shoring Installation",
          "Bench Excavations (SWMS)",
          "Vehicle Movement Plan",
          "Service Plan with Surveyor",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "roller_specialised",
        label: "Specialised Techniques",
        options: [
          "Overlap Passes",
          "Live Edge Rolling 45º",
          "Cross Lock Rolling",
          "Working on Gradient",
          "Use of MDNN / Nuke",
          "Use of Clegg",
          "Compaction QA",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },
  {
    key: "dump_truck",
    title: "Dump Truck Operator Competency",
    inSpec: true,
    fields: [
      { type: "text", name: "dump_name", label: "Name" },
      { type: "date", name: "dump_date", label: "Date" },
      { type: "text", name: "dump_years_on_trucks", label: "Years on Trucks" },
      {
        type: "radio",
        name: "dump_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "dump_types",
        label: "Dumper Types",
        options: [
          "Articulated Dump Truck (ADT)",
          "Front Dumper / Tipper",
          "Swivel Dumper",
          "Push Out Dumper",
          "Trailered Dumper",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_sizes",
        label: "Vehicle Size / Tonnes",
        options: [
          "10–20 Ton",
          "20–30 Ton",
          "30–40 Ton",
          "40 Ton+ (Mining)",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_makes",
        label: "Manufacturers",
        options: [
          "Hydrema",
          "Moxy",
          "Volvo",
          "Komatsu",
          "Terex",
          "Bell",
          "CAT",
          "Doosan / Develon",
          "Liebherr",
          "John Deere",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_knowledge",
        label: "Knowledge & Experience",
        options: [
          "Bulk Earthworks",
          "Place / Spread Material to Height",
          "Work in Wet Conditions",
          "Long Distance Reverse",
          "Tip on Steep Gradient",
          "Travel Up / Down Gradient",
          "Reverse Using Spotter / MPC",
          "Reverse with Mirrors / Camera",
          "Reverse to Live Edge",
          "Reverse Trailer with Mirrors / Camera",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_site_mgmt",
        label: "Stockpile & Site Management",
        options: [
          "Load to Stockpile",
          "Ramp on Stockpile",
          "Maintain Communication",
          "Vehicle Movement Plan (VMP)",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_env",
        label: "Construction & Environmental Works",
        options: [
          "SRP Construction",
          "DB Construction",
          "Environmental Works",
          "Build Bunds for Water Control",
          "Silt Fence Trenching",
          "Muck Outs",
          "Stream Diversions",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "dump_sop",
        label: "Safe Operating Practices",
        options: [
          "Plant Operating Zone",
          "Flag Wide / Over-Dim Load",
          "Pre-Start on Machine",
          "Exclusion Zones",
          "Secure Loads / Restraints",
          "Tier Weights & GVMs",
          "Work with Load Pilot",
          "Understand Load Scales",
          "Load Distribution",
          "Work Near Bench Excavations",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },
  {
    key: "digger_excavator",
    title: "Digger / Excavator Operator Competency",
    inSpec: true,
    fields: [
      { type: "text", name: "digger_name", label: "Name" },
      { type: "date", name: "digger_date", label: "Date" },
      {
        type: "text",
        name: "digger_years_on_machine",
        label: "Years on Machine",
      },
      {
        type: "radio",
        name: "digger_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "digger_types",
        label: "Digger Types / Attachments",
        options: [
          "Tracked Digger",
          "Wheeled Digger",
          "Spider Digger",
          "Back Hoe",
          "Rock Bucket",
          "Grading Bucket",
          "Rip Pick",
          "Grading Beam",
          "Auger Attachment",
          "Plate Compactor",
          "Grapple Attachment",
          "Long Reach",
          "Breaker / Hammer",
          "Tilt Rotator",
          "Thumb Hi Rail",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "digger_size",
        label: "Machine Size",
        options: ["0–10 Ton", "10–20 Ton", "20–35 Ton", "35–70 Ton"].map(
          (s) => ({ label: s, value: s })
        ),
      },
      {
        type: "checkbox",
        name: "digger_knowledge",
        label: "Knowledge & Experience",
        options: [
          "Bulk Earthworks",
          "Place / Spread Material",
          "Load Dumpers",
          "Load Road Truck & Trailers",
          "Cut Batters",
          "Grade Materials / Chase Layers",
          "Stockpile Management",
          "Build Ramp to Work from Stockpile",
          "Receive & Pull Up Materials",
          "Trenching / Back Filling",
          "Maintain Trench Height",
          "Cross-Sectional Drawings",
          "Plant Operating Zone",
          "Permits to Dig / Penetrate",
          "Safe Operating Procedures",
          "Sling Loads from Digger",
          "Shoring Installation",
          "Bench Excavations (SWMS)",
          "Vehicle Movement Plan",
          "Service Plan with Surveyor",
          "SRP Construction",
          "DB Construction",
          "Environmental Works",
          "Build Bunds / Silt Fence Trenching / Stream Diversions",
          "Drainage, Swales, Culverts, Pads, Foundations – within 20mm of Design",
          "Coordinate Surveyor Set Out, Topcon / Leica / Trimble / GPS",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },

  // ——— Commercial / Residential Construction ———
  {
    key: "construction_competency",
    title: "Commercial / Residential Construction Competency",
    inSpec: true,
    fields: [
      {
        type: "text",
        name: "construction_form_name",
        label: "Form Name / Position",
      },
      { type: "date", name: "construction_form_date", label: "Date" },
      {
        type: "text",
        name: "construction_years_in_trade",
        label: "Years in Trade",
      },
      {
        type: "radio",
        name: "construction_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "construction_tools",
        label: "Tools / Competency",
        options: [
          "Electric Drill",
          "Impact Driver",
          "Hammer / Breaker Drill",
          "Belt Sander",
          "Angle Grinder",
          "Circular / Skill Saw",
          "Drop Saw",
          "Drill Press",
          "Bench / Table Saw",
          "Bench Grinder",
          "Nail Gun",
          "Planer / Router",
          "Sabre Saw",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "construction_experience",
        label: "Construction Experience",
        options: [
          "Foundation / Excavation Set Out",
          "Pile Foundations",
          "Concrete Block / Slab",
          "Underpinning",
          "Formwork Systems",
          "Steel Fixing / Reinforcing",
          "Steel Mesh Installation",
          "Rebar Fixing / Bending / Caging",
          "Precast Panel Preparation",
          "Metal Framing / Rondo / Suspended Framing",
          "Timber Framing",
          "Ceiling Systems",
          "Longrun / Colour Steel / Zincalume",
          "Roofing / Membranes / Flashing",
          "Weatherboard / Timber / Linear / Battens / Flashings",
          "Exteriors & Cladding",
          "Sheet Panel Systems",
          "Window Installation",
          "Fascia / Soffits",
          "Gib Board Systems / Skirtings / Architraves / Scotia",
          "Interiors & Linings / Veneer / Plywood / Door Hanging / Fire Door Installation",
          "Security Doors / Lock / Hinges / Door Handles",
          "Concrete Slabs / Placing & Finishing",
          "Commercial / Residential Carpentry",
          "Interior / Joinery Carpentry",
          "Framing Carpentry",
          "Precast Carpentry",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },

  // ——— Hospitality (Front of House & Back of House) ———
  {
    key: "foh_hospitality",
    title: "Front of House (Hospitality)",
    inSpec: true,
    fields: [
      { type: "text", name: "foh_form_name", label: "Form Name / Position" },
      { type: "date", name: "foh_form_date", label: "Date" },
      { type: "text", name: "foh_years_in_trade", label: "Years in Trade" },
      {
        type: "radio",
        name: "foh_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "checkbox",
        name: "foh_uniform",
        label: "Uniform Requirements (All FOH Roles)",
        options: [
          "Black dress pants",
          "Black button-up shirt",
          "Black closed toe shoes",
          "Hair tied up and back",
          "Facial hair trimmed and tidy",
          "Offensive tattoos covered",
          "Facial piercings removed (if possible)",
          "No low-hanging earrings or bracelets",
          "Good personal hygiene",
        ].map((s) => ({ label: s, value: s })),
      },
      // Barista
      {
        type: "text",
        name: "barista_how_long",
        label: "Barista – How long making coffee?",
      },
      {
        type: "text",
        name: "barista_volume",
        label: "Barista – Coffees per hour/day?",
      },
      {
        type: "text",
        name: "barista_env",
        label: "Barista – Environments worked (Cafe / Coffee Cart)",
      },
      {
        type: "radio",
        name: "barista_coffee_art",
        label: "Barista – Coffee art",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "barista_grinder",
        label: "Barista – Manage grinder",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "barista_pos",
        label: "Barista – POS service",
        options: YES_NO,
      },
      // Bar Staff
      {
        type: "text",
        name: "bar_staff_env",
        label:
          "Bar Staff – Environments (Nightclub / Pub / Gastro Bar / Restaurant / Cafe / Events)",
      },
      {
        type: "radio",
        name: "bar_staff_cocktail",
        label: "Cocktail knowledge",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "bar_staff_licensing",
        label: "Understands licensing laws",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "bar_staff_tools",
        label: "Experience using",
        options: ["Taps", "Speed pourers", "Nip pourers"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "radio",
        name: "bar_staff_pos",
        label: "POS service",
        options: YES_NO,
      },
      // Duty Manager
      {
        type: "text",
        name: "duty_manager_cert_no",
        label: "Duty Manager – Current Manager’s Certificate / Number",
      },
      {
        type: "text",
        name: "duty_manager_license_held_for",
        label: "Duty Manager – License held for",
      },
      {
        type: "text",
        name: "duty_manager_work_history",
        label: "Duty Manager – Work history",
      },
      {
        type: "radio",
        name: "duty_manager_licensing",
        label: "Understands liquor licensing laws",
        options: YES_NO,
      },
      // Restaurant / Cafe / Event Staff
      {
        type: "text",
        name: "restaurant_work_history",
        label: "Restaurant Service – Work history & duration",
      },
      {
        type: "radio",
        name: "restaurant_silver_service",
        label: "Restaurant – Silver service",
        options: YES_NO,
      },
      {
        type: "text",
        name: "restaurant_tables",
        label: "Restaurant – # tables managed per section",
      },
      {
        type: "radio",
        name: "restaurant_wine_service",
        label: "Wine service experience",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "cafe_can_make_coffee",
        label: "Cafe Staff – Can make coffee?",
        options: YES_NO,
      },
      { type: "text", name: "cafe_roles", label: "Cafe Staff – Roles covered" },
      {
        type: "radio",
        name: "cafe_food_prep",
        label: "Cafe Staff – Food prep/kitchen work?",
        options: YES_NO,
      },
      {
        type: "text",
        name: "event_work_history",
        label: "Event Staff – Work history & employer",
      },
      {
        type: "text",
        name: "event_roles",
        label: "Event Staff – Roles covered",
      },
    ],
  },
  {
    key: "boh_hospitality",
    title: "Back of House (Hospitality & Catering)",
    inSpec: true,
    fields: [
      {
        type: "radio",
        name: "boh_competency_level",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      // Chef
      { type: "text", name: "chef_years", label: "Chef – Years as a chef" },
      {
        type: "text",
        name: "chef_qualified",
        label: "Chef – Qualified or self-taught?",
      },
      { type: "text", name: "chef_work_history", label: "Chef – Work history" },
      {
        type: "text",
        name: "chef_styles",
        label:
          "Chef – Styles managed (Restaurant / Rest Home / Bulk Cooking / Cafe)",
      },
      {
        type: "text",
        name: "chef_dietary",
        label: "Chef – Understand dietary needs? (Explain)",
      },
      {
        type: "checkbox",
        name: "chef_uniform",
        label: "Chef – Uniform",
        options: [
          "Chef Jacket",
          "Buttons",
          "Chef Pants",
          "Neckerchief",
          "Headwear",
          "Closed-toe footwear",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "chef_own_knives",
        label: "Chef – Own knives?",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "chef_sole_charge",
        label: "Chef – Can work sole charge?",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "chef_happy_dishes",
        label: "Chef – Happy to do dishes?",
        options: YES_NO,
      },
      // Catering Assistant
      {
        type: "text",
        name: "catering_experience",
        label: "Catering Assistant – Experience & employer",
      },
      {
        type: "radio",
        name: "catering_food_prep",
        label: "Food prep experience",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "catering_cooked_for_service",
        label: "Cooked food for service",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "catering_manage_section",
        label: "Can manage a section?",
        options: YES_NO,
      },
      {
        type: "radio",
        name: "catering_happy_dishes",
        label: "Happy doing dishes?",
        options: YES_NO,
      },
      // Kitchen Hand / Porter
      {
        type: "radio",
        name: "kh_experienced",
        label: "Kitchen Hand / Porter – Experienced?",
        options: YES_NO,
      },
      {
        type: "text",
        name: "kh_work_history",
        label: "Kitchen Hand / Porter – Work history",
      },
      {
        type: "radio",
        name: "kh_understands_role",
        label: "Understands Kitchen Hand requirements?",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "boh_uniform",
        label: "Uniform for Back of House",
        options: [
          "Black pants",
          "Black T-shirt / Polo top (no logos/rips)",
          "Clean black closed-toe shoes",
          "Trimmed facial hair",
          "Hair tied back",
          "Personal hygiene maintained",
        ].map((s) => ({ label: s, value: s })),
      },
    ],
  },

  // ——— Engineering ———
  {
    key: "welder_fabricator",
    title: "Welder & Fabricator Competency",
    inSpec: true,
    fields: [
      {
        type: "checkbox",
        name: "welder_technical",
        label: "Technical Skills",
        options: [
          "Welding processes (MIG, TIG, etc.)",
          "Blueprint and technical drawing reading",
          "Metal fabrication (cutting, shaping, assembly)",
          "Material knowledge (Steel, Aluminum, etc.)",
          "Tool operation (grinders, drills)",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "welder_safety",
        label: "Safety & Quality",
        options: [
          "Adherence to safety protocols & PPE use",
          "Quality control & weld inspection",
          "Troubleshooting & problem-solving",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "welder_soft_skills",
        label: "Soft Skills",
        options: [
          "Attention to detail & precision",
          "Physical stamina",
          "Effective team communication",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "welder_own_transport",
        label: "Own Transport",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "welder_ppe",
        label: "Basic PPE – What do you have?",
        options: [
          "Boots",
          "Hard Hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "welder_competency",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "text",
        name: "welder_places_done",
        label: "Name two places you have performed the above",
      },
    ],
  },
  {
    key: "cnc_operator",
    title: "CNC Machine Operator Competency",
    inSpec: true,
    fields: [
      {
        type: "checkbox",
        name: "cnc_technical",
        label: "Technical Skills",
        options: [
          "Machine Setup and Operation",
          "Basic G-code and M-code Programming",
          "Blueprint and Specification Reading",
          "Use of Precision Measuring Tools (Calipers, Micrometers)",
          "Tooling Selection",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cnc_safety",
        label: "Safety & Quality",
        options: [
          "Adherence to Machine Safety Procedures",
          "Quality Control and In-process Inspections",
          "Routine Machine Maintenance and Troubleshooting",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cnc_soft_skills",
        label: "Soft Skills",
        options: [
          "Attention to Detail and Precision",
          "Problem-Solving",
          "Efficient Time Management",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "cnc_own_transport",
        label: "Own Transport",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "cnc_ppe",
        label: "Basic PPE – What do you have?",
        options: [
          "Boots",
          "Hard Hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "cnc_competency",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "text",
        name: "cnc_places_done",
        label: "Name two places you have performed the above",
      },
    ],
  },

  // ——— Drain Layer, Concrete, Cleaner ———
  {
    key: "drain_layer",
    title: "Drain Layer Labourer (Skilled & Qualified)",
    inSpec: true,
    fields: [
      {
        type: "checkbox",
        name: "drain_core_duties",
        label: "Core Duties",
        options: [
          "Digging trenches and holes (manually and with machinery)",
          "Moving and transporting materials (pipes, gravel, soil)",
          "Assisting with the placement and alignment of pipes",
          "Sealing joints and backfilling trenches",
          "Maintaining and cleaning tools and equipment",
          "Following directions from the drain layer or foreman",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "drain_knowledge",
        label: "Essential Knowledge",
        options: [
          "Basic understanding of drainage principles",
          "Awareness of common materials (PVC, concrete)",
          "Recognition of proper pipe gradients and angles",
          "Knowledge of basic construction and safety terms",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "drain_safety",
        label: "Safety and Regulations",
        options: [
          "Strict adherence to site safety rules",
          "Correct use of PPE",
          "Knowledge of trenching and excavation safety (e.g., shoring)",
          "Awareness of underground utilities",
          "Hazard identification and reporting",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "drain_soft_skills",
        label: "Physical and Soft Skills",
        options: [
          "Physical fitness and strength",
          "Stamina for long hours and weather",
          "Strong communication and teamwork",
          "Problem-solving and adaptability",
          "Punctuality and reliability",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "drain_own_transport",
        label: "Own Transport",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "drain_ppe",
        label: "Basic PPE – What do you have?",
        options: [
          "Boots",
          "Hard Hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "drain_competency",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "text",
        name: "drain_places_done",
        label: "Name two places you have performed the above",
      },
    ],
  },
  {
    key: "concrete_labour",
    title: "Concrete Skilled Labour Competency",
    inSpec: true,
    fields: [
      { type: "text", name: "concrete_name", label: "Name" },
      { type: "date", name: "concrete_date", label: "Date" },
      {
        type: "checkbox",
        name: "concrete_knowledge",
        label: "Knowledge",
        options: [
          "Knows types of concrete",
          "Understands curing and admixtures",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "concrete_prep_formwork",
        label: "Preparation & Formwork",
        options: [
          "Sets up forms correctly",
          "Places and ties reinforcement properly",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "concrete_mixing_pouring",
        label: "Mixing & Pouring",
        options: [
          "Mixes and pours concrete correctly",
          "Uses correct water-cement ratio",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "concrete_finishing",
        label: "Finishing",
        options: [
          "Applies floated/trowelled finish",
          "Produces non-slip broom finish",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "concrete_tools",
        label: "Tools & Equipment",
        options: ["Uses and maintains tools safely"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "checkbox",
        name: "concrete_hs",
        label: "Health & Safety",
        options: ["Wears PPE", "Follows safe work practices"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      {
        type: "checkbox",
        name: "concrete_quality",
        label: "Quality",
        options: ["Identifies and corrects defects"].map((s) => ({
          label: s,
          value: s,
        })),
      },
      { type: "text", name: "concrete_comments", label: "Comments" },
      {
        type: "radio",
        name: "concrete_own_transport",
        label: "Own Transport",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "concrete_ppe",
        label: "Basic PPE – What do you have?",
        options: [
          "Boots",
          "Hard Hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "concrete_competency",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "text",
        name: "concrete_places_done",
        label: "Name two places you have performed the above",
      },
    ],
  },
  {
    key: "cleaner_competency",
    title: "Cleaner Competency",
    inSpec: true,
    fields: [
      { type: "text", name: "cleaner_name", label: "Name" },
      {
        type: "checkbox",
        name: "cleaner_knowledge",
        label: "Knowledge",
        options: [
          "Knows cleaning products and safe use",
          "Understands cleaning procedures for different surfaces",
          "Follows hygiene and infection control practices",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cleaner_techniques",
        label: "Cleaning Techniques",
        options: [
          "Sweeps, vacuums, and mops floors correctly",
          "Cleans and sanitizes bathrooms and kitchens",
          "Dusts and wipes surfaces properly",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cleaner_waste",
        label: "Waste Management",
        options: [
          "Collects and disposes of rubbish correctly",
          "Segregates recyclables and waste",
          "Maintains cleaning equipment and storage",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cleaner_hs",
        label: "Health & Safety",
        options: [
          "Wears appropriate PPE",
          "Handles chemicals safely",
          "Reports hazards and unsafe conditions",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "checkbox",
        name: "cleaner_efficiency",
        label: "Efficiency & Reliability",
        options: [
          "Completes tasks on time",
          "Follows schedules consistently",
          "Works independently with minimal supervision",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "cleaner_own_transport",
        label: "Own Transport",
        options: YES_NO,
      },
      {
        type: "checkbox",
        name: "cleaner_ppe",
        label: "Basic PPE – What do you have?",
        options: [
          "Boots",
          "Hard Hat",
          "Earmuffs",
          "Gloves",
          "Glasses",
          "High Viz",
        ].map((s) => ({ label: s, value: s })),
      },
      {
        type: "radio",
        name: "cleaner_competency",
        label: "Competency (A0–A4)",
        options: A0A4Scale,
      },
      {
        type: "text",
        name: "cleaner_places_done",
        label: "Name two places you have performed the above",
      },
    ],
  },
];

// -------------------------------------------------------------
// 3) Generic field + section renderer
// -------------------------------------------------------------

function FieldRenderer({ field }: { field: SectionField }) {
  const id = useMemo(
    () => `${field.name}_${Math.random().toString(36).slice(2, 8)}`,
    [field.name]
  );
  const label = field.label ?? field.name;

  if (field.type === "textarea") {
    return (
      <div className="mb-4">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          {label}
          {field.required && " *"}
        </label>
        <textarea
          id={id}
          name={field.name}
          required={field.required}
          rows={(field as TextAreaField).rows ?? 3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        {field.help && (
          <p className="text-xs text-gray-500 mt-1">{field.help}</p>
        )}
      </div>
    );
  }

  if (field.type === "file") {
    const f = field as FileField;
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {field.required && " *"}
        </label>
        <input
          id={id}
          name={field.name}
          type="file"
          required={field.required}
          multiple={!!f.multiple}
          accept={f.accept}
          className="w-full px-3 py-2 border border-gray-300 rounded-md cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />
        {field.help && (
          <p className="text-xs text-gray-500 mt-1">{field.help}</p>
        )}
      </div>
    );
  }

  if (field.type === "radio") {
    const f = field as RadioField;
    return (
      <div className="mb-4">
        <p className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {field.required && " *"}
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {f.options.map((opt) => (
            <label
              key={opt.value}
              className="inline-flex items-center text-sm text-gray-800"
            >
              <input
                type="radio"
                name={field.name}
                value={opt.value}
                required={field.required}
                className="form-radio"
              />
              <span className="ml-2">{opt.label}</span>
            </label>
          ))}
        </div>
        {field.help && (
          <p className="text-xs text-gray-500 mt-1">{field.help}</p>
        )}
      </div>
    );
  }

  if (field.type === "checkbox") {
    const f = field as CheckboxField;
    return (
      <div className="mb-4">
        <p className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {field.required && " *"}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {f.options.map((opt) => (
            <label
              key={opt.value}
              className="inline-flex items-center text-sm text-gray-800"
            >
              <input
                type="checkbox"
                name={field.name}
                value={opt.value}
                className="form-checkbox"
              />
              <span className="ml-2">{opt.label}</span>
            </label>
          ))}
        </div>
        {field.help && (
          <p className="text-xs text-gray-500 mt-1">{field.help}</p>
        )}
      </div>
    );
  }

  // text/email/tel/date/number
  const t = field as TextField;
  const isSalary = field.name === "driver_profile_salary"; // 👈 add this

  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
        {field.required && " *"}
      </label>
      <input
        id={id}
        name={field.name}
        type={t.type}
        required={field.required}
        // 👇 only applies to the salary field
        min={isSalary ? 10 : undefined}
        max={isSalary ? 200 : undefined}
        step={isSalary ? "0.01" : undefined}
        inputMode={isSalary ? "decimal" : undefined}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      {field.help && <p className="text-xs text-gray-500 mt-1">{field.help}</p>}
    </div>
  );
}

function SectionBlock({
  section,
  open = false,
}: {
  section: Section;
  open?: boolean;
}) {
  return (
    <AccordionDropdown title={section.title} required defaultOpen={open}>
      {section.fields.map((f) => (
        <FieldRenderer key={`${section.key}-${f.name}`} field={f} />
      ))}
    </AccordionDropdown>
  );
}

// -------------------------------------------------------------
// 4) Build FormData with bracketed keys (handles radios, checkboxes, files, selects)
// -------------------------------------------------------------
function buildFormDataFromForm(formEl: HTMLFormElement): FormData {
  const fd = new FormData();

  const add = (name: string, value: string | Blob) => {
    fd.append(`payload[${name}]`, value as any);
  };

  Array.from(formEl.elements).forEach((el) => {
    const field = el as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement;
    const name = (field.getAttribute("name") || "").trim();
    if (!name || field.hasAttribute("disabled")) return;

    if (field instanceof HTMLInputElement) {
      const type = (field.type || "").toLowerCase();

      if (type === "radio") {
        if (field.checked) add(name, field.value);
        return;
      }

      if (type === "checkbox") {
        if (field.checked)
          fd.append(`payload[${name}][]`, field.value || "true");
        return;
      }

      if (type === "file") {
        const files = field.files;
        if (!files || files.length === 0) return;
        if (field.multiple) {
          Array.from(files).forEach((f) => fd.append(`payload[${name}][]`, f));
        } else {
          fd.append(`payload[${name}]`, files[0]);
        }
        return;
      }

      add(name, field.value ?? "");
      return;
    }

    if (field instanceof HTMLTextAreaElement) {
      add(name, field.value ?? "");
      return;
    }

    if (field instanceof HTMLSelectElement) {
      if (field.multiple) {
        Array.from(field.selectedOptions).forEach((opt) =>
          fd.append(`payload[${name}][]`, opt.value)
        );
      } else {
        add(name, field.value ?? "");
      }
    }
  });

  // ---- Map + clamp salary to hourly_rate for backend ----
  const salaryEl = formEl.elements.namedItem(
    "driver_profile_salary"
  ) as HTMLInputElement | null;
  if (salaryEl) {
    const raw = Number(salaryEl.value);
    // clamp to a sensible range (update if your business rules differ)
    const clean = Number.isFinite(raw) ? Math.max(10, Math.min(200, raw)) : 0;

    // send both keys (safe), or delete the old one if you prefer only hourly_rate
    fd.set("payload[hourly_rate]", clean.toFixed(2));
    // optional: keep the original too
    // fd.set("payload[driver_profile_salary]", clean.toFixed(2));

    // or if you want only hourly_rate in the backend, uncomment next line:
    // fd.delete("payload[driver_profile_salary]");
  }

  return fd;
}

// -------------------------------------------------------------
// 5) Main component
// -------------------------------------------------------------

export default function FormSubmission() {
  const dispatch = useAppDispatch();
  const { currentForm, status, error } = useAppSelector((s) => s.profileForm);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token");
  const navigate = useNavigate();

  // UI state reused from your original component (warehouse fitness branch)
  const [fitnessStatus, setFitnessStatus] = useState<"yes" | "no" | "">("");

  useEffect(() => {
    if (token) dispatch(fetchSingleForm({ token }));
  }, [token, dispatch]);

  // Map legacy keys to new ones so old forms still show sections
  const LEGACY_SECTION_ALIASES: Record<string, string> = {
    drive_profile: "driver_profile",
    builders_profile: "construction_competency",
    wheels_tracks_and_rollers_profile: "driver_profile",
  };

  const specSections = useMemo(() => {
    const selected = Array.isArray(currentForm?.sections)
      ? currentForm.sections
      : [];
    const normalized = selected.map((k) => LEGACY_SECTION_ALIASES[k] ?? k);

    const enabledKeys = new Set<string>(
      normalized.length
        ? normalized
        : SECTIONS.filter((s) => s.inSpec).map((s) => s.key)
    );
    return SECTIONS.filter((s) => enabledKeys.has(s.key));
  }, [currentForm]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;

    const urlToken =
      new URLSearchParams(window.location.search).get("token") ?? "";
    if (!urlToken) return;

    // Build FormData instead of plain object
    const formData = buildFormDataFromForm(formEl);

    // Optional: log for debugging
    // for (const [k, v] of formData.entries()) console.log(k, v);

    dispatch(submitForm({ token: urlToken, formData }))
      .unwrap()
      .then(() => navigate("/form-success"))
      .catch(() => console.error(error));
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-screen w-screen">
        <div>
          <LoadingSpinner size="lg" />
          <p className="italic mt-2">preparing your form</p>
        </div>
      </div>
    );
  }
  if (status === "failed")
    return (
      <div className="text-center text-red-500">Error: {String(error)}</div>
    );
  if (!currentForm)
    return <div className="text-center text-gray-500">No form found</div>;

  return (
    <div className="bg-gray-200 py-11">
      <div className="max-w-5xl mx-auto p-6 my-10 bg-white">
        <div className="drf-form-top-area mb-8">
          <div className="drf-form-top-logo mb-4">
            <img
              className="mx-auto"
              src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/dr-logo.png"
              alt="Logo"
            />
          </div>
          <div className="drf-description mb-6">
            <p className="text-gray-600">Please complete the form below.</p>
          </div>
        </div>

        <form method="POST" onSubmit={handleSubmit}>
          {/* Always-on identity section */}
          <SectionBlock
            section={SECTIONS.find((s) => s.key === "identity")!}
            open
          />

          {/* Conditional warehouse fitness branch (kept to preserve your UI behaviour) */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-3">
              Are you physically fit to perform job duties?{" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-6 mb-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="iea_physically_fit"
                  value="yes"
                  className="mr-2"
                  checked={fitnessStatus === "yes"}
                  onChange={() => setFitnessStatus("yes")}
                />
                Yes
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="iea_physically_fit"
                  value="no"
                  className="mr-2"
                  checked={fitnessStatus === "no"}
                  onChange={() => setFitnessStatus("no")}
                />
                No
              </label>
            </div>
            {fitnessStatus === "yes" && (
              <div className="mb-3">
                <label className="block text-gray-700 mb-2">
                  Maximum weight you can safely lift
                </label>
                <select
                  className="w-full p-2 border rounded"
                  name="iea_max_lift"
                >
                  <option value="">Select weight range</option>
                  <option value="10-15kg">10-15kg</option>
                  <option value="15-20kg">15-20kg</option>
                  <option value="20kg+">20kg+</option>
                </select>
              </div>
            )}
            {fitnessStatus === "no" && (
              <div className="mb-3">
                <label className="block text-gray-700 mb-2">
                  Please describe any injuries or limitations
                </label>
                <textarea
                  className="w-full p-2 border rounded"
                  rows={3}
                  name="iea_injury_notes"
                  placeholder="Describe your physical limitations..."
                />
              </div>
            )}
          </div>

          {/* Render spec-driven sections that are enabled in currentForm.sections */}
          {specSections
            .filter((s) => s.key !== "identity")
            .map((section) => (
              <SectionBlock key={section.key} section={section} />
            ))}

          <hr className="mt-[50px] mb-[20px]" />
          <div className="drf-form-buttons-area mt-8">
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
