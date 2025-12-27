// src/components/ui/FieldSelectionModal.tsx
import { useState, useEffect } from "react";

export type FieldCategory = {
  label: string;
  fields: Array<{ key: string; label: string }>;
};

export type FormSchema = {
  key: string;
  title: string;
  fields: Array<{
    name: string;
    label: string;
    type: string;
  }>;
};

interface FieldSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (selectedFields: string[]) => void;
  title?: string;
  formSchema?: FormSchema[]; // Optional: if provided, use this instead of defaults
}

// Function to convert form schema to field categories
const convertSchemaToCategories = (schema: FormSchema[]): FieldCategory[] => {
  return schema.map((section) => ({
    label: section.title,
    fields: section.fields.map((field) => ({
      key: field.name,
      label: field.label,
    })),
  }));
};

const DEFAULT_FIELD_CATEGORIES: FieldCategory[] = [
  {
    label: "Personal Information",
    fields: [
      { key: "fullName", label: "Full Name" },
      { key: "first_name", label: "First Name" },
      { key: "middle_name", label: "Middle Name" },
      { key: "last_name", label: "Last Name" },
      { key: "phone_number", label: "Phone Number" },
      { key: "email", label: "Email" },
      { key: "driver_profile_email", label: "Driver Profile Email" },
      { key: "address", label: "Full Address" },
      { key: "street_address", label: "Street Address" },
      { key: "city", label: "City" },
      { key: "town", label: "Town" },
      { key: "postal_code", label: "Postal Code" },
      { key: "area_code", label: "Area Code" },
      { key: "driver_profile_area_code", label: "Driver Profile Area Code" },
      { key: "date_of_birth", label: "Date of Birth" },
      { key: "driver_profile_date_of_birth", label: "Driver Profile DOB" },
      { key: "candidate_image", label: "Profile Photo" },
    ],
  },
  {
    label: "Professional Details",
    fields: [
      { key: "experience", label: "Years of Experience" },
      { key: "driver_years_experience", label: "Driver Years Experience" },
      { key: "driver_profile_experience", label: "Driver Profile Experience" },
      { key: "industry", label: "Industry Experience" },
      { key: "driver_industry_experience", label: "Driver Industry Experience" },
      { key: "driver_profile_industry", label: "Driver Profile Industry" },
      { key: "license_class", label: "License Classes" },
      { key: "driver_license_class", label: "Driver License Class" },
      { key: "driver_profile_license_class", label: "Driver Profile License Class" },
      { key: "gearbox", label: "Gearbox Experience" },
      { key: "driver_gearbox_experience", label: "Driver Gearbox Experience" },
      { key: "driver_profile_gearbox", label: "Driver Profile Gearbox" },
      { key: "own_transport", label: "Own Transport" },
      { key: "salary", label: "Expected Rate" },
      { key: "hourly_rate", label: "Hourly Rate" },
      { key: "driver_profile_salary", label: "Driver Profile Salary" },
      { key: "rate", label: "Rate" },
      { key: "ppe", label: "PPE" },
      { key: "basic_ppe", label: "Basic PPE" },
      { key: "driver_profile_ppe", label: "Driver Profile PPE" },
      { key: "qualifications", label: "Qualifications" },
      { key: "driver_profile_qualifications", label: "Driver Profile Qualifications" },
    ],
  },
  {
    label: "Driver Profile",
    fields: [
      { key: "driver_competency_level", label: "Competency Level" },
      { key: "driver_experience", label: "Driver Experience" },
      { key: "driver_construction_experience", label: "Construction Experience" },
      { key: "driver_work_history_company_1", label: "Work History - Company 1" },
      { key: "driver_work_history_company_2", label: "Work History - Company 2" },
    ],
  },
  {
    label: "Documents",
    fields: [
      { key: "driver_license_front", label: "Driver License (Front)" },
      { key: "driver_license_back", label: "Driver License (Back)" },
      { key: "visa_upload", label: "Visa" },
      { key: "candidate_cv", label: "CV" },
      { key: "passport_or_birth_cert", label: "Passport/Birth Certificate" },
      { key: "other_documents", label: "Other Documents" },
    ],
  },
  {
    label: "Warehouse Profile",
    fields: [
      { key: "wh_years_experience", label: "Years Experience" },
      { key: "wh_competencies", label: "Competencies" },
      { key: "wh_forklift_license", label: "Forklift License" },
      { key: "wh_forklift_endorsements", label: "Forklift Endorsements" },
      { key: "wh_forklift_types", label: "Forklift Types" },
      { key: "wh_years_forklift_experience", label: "Years Forklift Experience" },
      { key: "wh_competency_level", label: "Competency Level" },
    ],
  },
  {
    label: "Health & Safety",
    fields: [
      { key: "iea_physically_fit", label: "Physically Fit" },
      { key: "iea_max_lift", label: "Max Lift" },
      { key: "iea_injury_notes", label: "Injury Notes" },
    ],
  },
  {
    label: "Traffic Management",
    fields: [
      { key: "tm_experience", label: "TM Experience" },
    ],
  },
  {
    label: "Roller Operator",
    fields: [
      { key: "roller_name", label: "Name" },
      { key: "roller_date", label: "Date" },
      { key: "roller_years_on_machine", label: "Years on Machine" },
      { key: "roller_competency_level", label: "Competency Level" },
      { key: "roller_types", label: "Roller Types" },
      { key: "roller_drum_types", label: "Drum Types" },
      { key: "roller_makes", label: "Makes" },
      { key: "roller_knowledge", label: "Knowledge" },
      { key: "roller_sop", label: "SOP" },
      { key: "roller_specialised", label: "Specialised" },
    ],
  },
  {
    label: "Dump Truck",
    fields: [
      { key: "dump_name", label: "Name" },
      { key: "dump_date", label: "Date" },
      { key: "dump_years_on_trucks", label: "Years on Trucks" },
      { key: "dump_competency_level", label: "Competency Level" },
      { key: "dump_types", label: "Dump Types" },
      { key: "dump_sizes", label: "Sizes" },
      { key: "dump_makes", label: "Makes" },
      { key: "dump_knowledge", label: "Knowledge" },
      { key: "dump_env", label: "Environment" },
      { key: "dump_sop", label: "SOP" },
      { key: "dump_site_mgmt", label: "Site Management" },
    ],
  },
  {
    label: "Digger Operator",
    fields: [
      { key: "digger_name", label: "Name" },
      { key: "digger_date", label: "Date" },
      { key: "digger_years_on_machine", label: "Years on Machine" },
      { key: "digger_competency_level", label: "Competency Level" },
      { key: "digger_types", label: "Digger Types" },
      { key: "digger_size", label: "Size" },
      { key: "digger_knowledge", label: "Knowledge" },
    ],
  },
  {
    label: "Construction",
    fields: [
      { key: "construction_form_name", label: "Name" },
      { key: "construction_form_date", label: "Date" },
      { key: "construction_years_in_trade", label: "Years in Trade" },
      { key: "construction_competency_level", label: "Competency Level" },
      { key: "construction_tools", label: "Tools" },
      { key: "construction_experience", label: "Experience" },
    ],
  },
  {
    label: "Food & Hospitality - FOH",
    fields: [
      { key: "foh_form_name", label: "Name" },
      { key: "foh_form_date", label: "Date" },
      { key: "foh_years_in_trade", label: "Years in Trade" },
      { key: "foh_competency_level", label: "Competency Level" },
      { key: "foh_uniform", label: "Uniform" },
    ],
  },
  {
    label: "Barista",
    fields: [
      { key: "barista_how_long", label: "How Long" },
      { key: "barista_volume", label: "Volume" },
      { key: "barista_env", label: "Environment" },
      { key: "barista_coffee_art", label: "Coffee Art" },
      { key: "barista_grinder", label: "Grinder" },
      { key: "barista_pos", label: "POS" },
    ],
  },
  {
    label: "Bar Staff",
    fields: [
      { key: "bar_staff_env", label: "Environment" },
      { key: "bar_staff_cocktail", label: "Cocktail" },
      { key: "bar_staff_licensing", label: "Licensing" },
      { key: "bar_staff_tools", label: "Tools" },
      { key: "bar_staff_pos", label: "POS" },
    ],
  },
  {
    label: "Duty Manager",
    fields: [
      { key: "duty_manager_cert_no", label: "Certificate Number" },
      { key: "duty_manager_license_held_for", label: "License Held For" },
      { key: "duty_manager_work_history", label: "Work History" },
      { key: "duty_manager_licensing", label: "Licensing" },
    ],
  },
  {
    label: "Restaurant",
    fields: [
      { key: "restaurant_work_history", label: "Work History" },
      { key: "restaurant_silver_service", label: "Silver Service" },
      { key: "restaurant_tables", label: "Tables" },
      { key: "restaurant_wine_service", label: "Wine Service" },
    ],
  },
  {
    label: "Cafe",
    fields: [
      { key: "cafe_can_make_coffee", label: "Can Make Coffee" },
      { key: "cafe_roles", label: "Roles" },
      { key: "cafe_food_prep", label: "Food Prep" },
    ],
  },
  {
    label: "Event",
    fields: [
      { key: "event_work_history", label: "Work History" },
      { key: "event_roles", label: "Roles" },
    ],
  },
  {
    label: "Back of House",
    fields: [
      { key: "boh_competency_level", label: "Competency Level" },
      { key: "boh_uniform", label: "Uniform" },
    ],
  },
  {
    label: "Chef",
    fields: [
      { key: "chef_years", label: "Years" },
      { key: "chef_qualified", label: "Qualified" },
      { key: "chef_work_history", label: "Work History" },
      { key: "chef_styles", label: "Styles" },
      { key: "chef_dietary", label: "Dietary" },
      { key: "chef_uniform", label: "Uniform" },
      { key: "chef_own_knives", label: "Own Knives" },
      { key: "chef_sole_charge", label: "Sole Charge" },
      { key: "chef_happy_dishes", label: "Happy Dishes" },
    ],
  },
  {
    label: "Catering",
    fields: [
      { key: "catering_experience", label: "Experience" },
      { key: "catering_food_prep", label: "Food Prep" },
      { key: "catering_cooked_for_service", label: "Cooked for Service" },
      { key: "catering_manage_section", label: "Manage Section" },
      { key: "catering_happy_dishes", label: "Happy Dishes" },
    ],
  },
  {
    label: "Kitchen Hand",
    fields: [
      { key: "kh_experienced", label: "Experienced" },
      { key: "kh_work_history", label: "Work History" },
      { key: "kh_understands_role", label: "Understands Role" },
    ],
  },
  {
    label: "Welder",
    fields: [
      { key: "welder_technical", label: "Technical Skills" },
      { key: "welder_safety", label: "Safety" },
      { key: "welder_soft_skills", label: "Soft Skills" },
      { key: "welder_own_transport", label: "Own Transport" },
      { key: "welder_ppe", label: "PPE" },
      { key: "welder_competency", label: "Competency" },
      { key: "welder_places_done", label: "Places Done" },
    ],
  },
  {
    label: "CNC Operator",
    fields: [
      { key: "cnc_technical", label: "Technical Skills" },
      { key: "cnc_safety", label: "Safety" },
      { key: "cnc_soft_skills", label: "Soft Skills" },
      { key: "cnc_own_transport", label: "Own Transport" },
      { key: "cnc_ppe", label: "PPE" },
      { key: "cnc_competency", label: "Competency" },
      { key: "cnc_places_done", label: "Places Done" },
    ],
  },
  {
    label: "Drain Layer",
    fields: [
      { key: "drain_core_duties", label: "Core Duties" },
      { key: "drain_knowledge", label: "Knowledge" },
      { key: "drain_safety", label: "Safety" },
      { key: "drain_soft_skills", label: "Soft Skills" },
      { key: "drain_own_transport", label: "Own Transport" },
      { key: "drain_ppe", label: "PPE" },
      { key: "drain_competency", label: "Competency" },
      { key: "drain_places_done", label: "Places Done" },
    ],
  },
  {
    label: "Concrete",
    fields: [
      { key: "concrete_name", label: "Name" },
      { key: "concrete_date", label: "Date" },
      { key: "concrete_knowledge", label: "Knowledge" },
      { key: "concrete_finishing", label: "Finishing" },
      { key: "concrete_prep_formwork", label: "Prep Formwork" },
      { key: "concrete_hs", label: "H&S" },
      { key: "concrete_quality", label: "Quality" },
      { key: "concrete_comments", label: "Comments" },
      { key: "concrete_own_transport", label: "Own Transport" },
      { key: "concrete_ppe", label: "PPE" },
      { key: "concrete_competency", label: "Competency" },
      { key: "concrete_places_done", label: "Places Done" },
    ],
  },
  {
    label: "Cleaner",
    fields: [
      { key: "cleaner_name", label: "Name" },
      { key: "cleaner_knowledge", label: "Knowledge" },
      { key: "cleaner_techniques", label: "Techniques" },
      { key: "cleaner_waste", label: "Waste" },
      { key: "cleaner_hs", label: "H&S" },
      { key: "cleaner_efficiency", label: "Efficiency" },
      { key: "cleaner_own_transport", label: "Own Transport" },
      { key: "cleaner_ppe", label: "PPE" },
      { key: "cleaner_competency", label: "Competency" },
      { key: "cleaner_places_done", label: "Places Done" },
    ],
  },
];

export default function FieldSelectionModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Select Fields for PDF",
  formSchema,
}: FieldSelectionModalProps) {
  // Convert formSchema to categories if provided, otherwise use defaults
  const categories = formSchema ? convertSchemaToCategories(formSchema) : DEFAULT_FIELD_CATEGORIES;
  
  // Debug: Log to verify schema is being received
  console.log('FieldSelectionModal - isOpen:', isOpen);
  console.log('FieldSelectionModal - formSchema:', formSchema);
  console.log('FieldSelectionModal - categories count:', categories.length);
  console.log('FieldSelectionModal - categories:', categories);
  
  const [selectedFields, setSelectedFields] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  // Get all field keys from all categories
  const allFieldKeys = categories.flatMap((cat) => cat.fields.map((f) => f.key));

  useEffect(() => {
    if (isOpen) {
      // Default to all fields selected when opening
      setSelectedFields(new Set(allFieldKeys));
      setSelectAll(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, formSchema]); // Add formSchema as dependency

  const handleToggleField = (fieldKey: string) => {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(fieldKey)) {
        next.delete(fieldKey);
      } else {
        next.add(fieldKey);
      }
      setSelectAll(next.size === allFieldKeys.length);
      return next;
    });
  };

  const handleToggleCategory = (categoryFields: Array<{ key: string; label: string }>) => {
    const categoryKeys = categoryFields.map((f) => f.key);
    const allSelected = categoryKeys.every((key) => selectedFields.has(key));

    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        categoryKeys.forEach((key) => next.delete(key));
      } else {
        categoryKeys.forEach((key) => next.add(key));
      }
      setSelectAll(next.size === allFieldKeys.length);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedFields(new Set());
      setSelectAll(false);
    } else {
      setSelectedFields(new Set(allFieldKeys));
      setSelectAll(true);
    }
  };

  const handleConfirm = () => {
    onConfirm(Array.from(selectedFields));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999999999999999999999999999999999999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col m-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-4 flex items-center gap-3 pb-3 border-b">
            <input
              type="checkbox"
              id="select-all"
              checked={selectAll}
              onChange={handleSelectAll}
              className="w-4 h-4 text-brand-500 border-gray-300 rounded focus:ring-brand-500"
            />
            <label htmlFor="select-all" className="font-semibold text-gray-900 cursor-pointer">
              Select All Fields
            </label>
            <span className="text-sm text-gray-500 ml-auto">
              {selectedFields.size} of {allFieldKeys.length} selected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {categories.map((category, catIdx) => {
              const categoryKeys = category.fields.map((f) => f.key);
              const allCategorySelected = categoryKeys.every((key) =>
                selectedFields.has(key)
              );
              const someCategorySelected =
                categoryKeys.some((key) => selectedFields.has(key)) &&
                !allCategorySelected;

              return (
                <div key={catIdx} className="border rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3 pb-2 border-b">
                    <input
                      type="checkbox"
                      id={`category-${catIdx}`}
                      checked={allCategorySelected}
                      ref={(input) => {
                        if (input) input.indeterminate = someCategorySelected;
                      }}
                      onChange={() => handleToggleCategory(category.fields)}
                      className="w-4 h-4 text-brand-500 border-gray-300 rounded focus:ring-brand-500"
                    />
                    <label
                      htmlFor={`category-${catIdx}`}
                      className="font-semibold text-gray-900 cursor-pointer"
                    >
                      {category.label}
                    </label>
                  </div>

                  <div className="space-y-2">
                    {category.fields.map((field) => (
                      <div key={field.key} className="flex items-center gap-2 pl-2">
                        <input
                          type="checkbox"
                          id={`field-${field.key}`}
                          checked={selectedFields.has(field.key)}
                          onChange={() => handleToggleField(field.key)}
                          className="w-4 h-4 text-brand-500 border-gray-300 rounded focus:ring-brand-500"
                        />
                        <label
                          htmlFor={`field-${field.key}`}
                          className="text-sm text-gray-700 cursor-pointer"
                        >
                          {field.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedFields.size === 0}
            className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
              selectedFields.size === 0
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-brand-500 hover:bg-brand-600"
            }`}
          >
            Download ({selectedFields.size} fields)
          </button>
        </div>
      </div>
    </div>
  );
}
