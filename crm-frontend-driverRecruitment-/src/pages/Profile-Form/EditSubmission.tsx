// src/pages/Profile-Form/EditSubmission.tsx
import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  fetchAllSubmission,
  updateSubmission,
} from "../../redux/features/profile-form/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import type { FormSubmission as FormSubmissionType } from "../../types/FormType";
import { ChevronLeftIcon } from "../../icons";
import ComponentCard from "../../components/common/ComponentCard";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import ErrorContainer from "../../components/ui/errorBox/errorContainer";
import toast from "react-hot-toast";

type FormSubmission = FormSubmissionType & {
  id: number | string;
  form_id?: number | string;
  created_at?: string;
  updated_at?: string;
  payload?: Record<string, any>;
  profile_id?: number | string;
};

const EditSubmission = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { allSubmission, status, error } = useAppSelector((s) => s.profileForm);
  
  const [submission, setSubmission] = useState<FormSubmission | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  useEffect(() => {
    if (!allSubmission.submissions || allSubmission.submissions.length === 0) {
      dispatch(fetchAllSubmission({ per_page: 100 }));
    }
  }, [dispatch, allSubmission.submissions]);

  useEffect(() => {
    if (id && allSubmission.submissions) {
      const found = allSubmission.submissions.find(
        (s: FormSubmission) => String(s.id) === String(id)
      );
      if (found) {
        setSubmission(found);
        setFormData(found.payload || {});
      }
    }
  }, [id, allSubmission.submissions]);

  const isLoading = status === "loading";

  if (isLoading && !submission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="p-6">
        <PageMeta
          title="Submission Not Found"
          description="The requested submission could not be found"
        />
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Submission Not Found</h2>
          <p className="text-gray-600 mb-4">
            The submission you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate("/profile-form/all-submission")}
            className="px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600"
          >
            Back to All Submissions
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (name: string, file: File | null) => {
    setFiles((prev) => ({ ...prev, [name]: file }));
  };

  const handleArrayChange = (name: string, value: string) => {
    // Handle comma-separated values for arrays
    const arrayValue = value.split(",").map((v) => v.trim()).filter(Boolean);
    setFormData((prev) => ({ ...prev, [name]: arrayValue }));
  };
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const submitData = new FormData();

    // Append all form data as payload
    Object.entries(formData).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          submitData.append(`payload[${key}][${index}]`, item);
        });
      } else if (value !== null && value !== undefined) {
        submitData.append(`payload[${key}]`, String(value));
      }
    });

    // Append files
    Object.entries(files).forEach(([key, file]) => {
      if (file) {
        submitData.append(`payload[${key}]`, file);
      }
    });

    try {
      await dispatch(
        updateSubmission({ id: Number(id), formData: submitData })
      ).unwrap();
      
      toast.success("Submission updated successfully!");
      navigate(`/profile-form/view-submission/${id}`);
    } catch (err: any) {
      toast.error(err || "Failed to update submission");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getArrayValue = (value: any): string => {
    if (Array.isArray(value)) return value.join(", ");
    return String(value || "");
  };

  const categories = [
    "Personal",
    "Driver",
    "Warehouse",
    "Physical",
    "Traffic Mgmt",
    "Roller",
    "Dump Truck",
    "Digger",
    "Construction",
    "FOH",
    "BOH",
    "Welder",
    "CNC",
    "Drain Layer",
    "Concrete",
    "Cleaner",
    "Documents",
  ];

  const toggleFilter = (category: string) => {
    setSelectedFilters((prev) =>
      prev.includes(category)
        ? prev.filter((f) => f !== category)
        : [...prev, category]
    );
  };

  const isSectionVisible = (category: string) => {
    return selectedFilters.length === 0 || selectedFilters.includes(category);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* <PageMeta
        title={`Edit - ${fullName}`}
        description={`Edit profile submission for ${fullName}`}
      />
      <PageBreadcrumb pageTitle="Edit Submission" />
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
          >
            <ChevronLeftIcon className="w-5 h-5 mr-1" />
            Back
          </button>
        </div>
      </div> */}
       <PageMeta
        title="Edit submission"
        description="Edit profile submission"
      />
      <PageBreadcrumb pageTitle="Edit submission" />
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ChevronLeftIcon className="w-5 h-5 mr-1" />
        Back to List
      </button>

      {/* Main Content */}
      <div className="max-w-8xl mx-auto py-8">
        <ErrorContainer error={error} />

        <form onSubmit={handleSubmit}>
          {/* Navigation Tabs - Badge Filter */}
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-4">
              {/* Mobile Quick Filter */}
              <div className="md:hidden mb-4">
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(!showMobileFilter)}
                  className="w-full px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 flex items-center justify-center gap-2"
                >
                  Quick Filter
                  <svg
                    className={`w-4 h-4 transition-transform ${showMobileFilter ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Mobile Dropdown */}
                {showMobileFilter && (
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg space-y-2">
                    {categories.map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => toggleFilter(category)}
                        className={`w-full px-3 py-2 text-sm rounded-md transition-colors ${
                          selectedFilters.includes(category)
                            ? 'bg-brand-500 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                    {selectedFilters.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedFilters([])}
                        className="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md border border-red-300"
                      >
                        Clear All Filters
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Desktop Badge Filter */}
              <div className="hidden md:flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleFilter(category)}
                    className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
                      selectedFilters.includes(category)
                        ? 'bg-brand-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                    {selectedFilters.includes(category) && (
                      <span className="ml-2">×</span>
                    )}
                  </button>
                ))}
                {selectedFilters.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedFilters([])}
                    className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-full border border-red-300"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Active Filters Info */}
              {selectedFilters.length > 0 && (
                <div className="mt-3 text-sm text-gray-600">
                  Showing {selectedFilters.length} of {categories.length} sections
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* Personal Information */}
            {isSectionVisible("Personal") && (
            <div id="section-personal">
              <ComponentCard title="Personal Information">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      name="first_name"
                      value={formData.first_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="middle_name">Middle Name</Label>
                    <Input
                      id="middle_name"
                      name="middle_name"
                      value={formData.middle_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      name="last_name"
                      value={formData.last_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      id="phone_number"
                      name="phone_number"
                      type="tel"
                      value={formData.phone_number || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_profile_email">Email</Label>
                    <Input
                      id="driver_profile_email"
                      name="driver_profile_email"
                      type="email"
                      value={formData.driver_profile_email || formData.email || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_profile_date_of_birth">Date of Birth</Label>
                    <Input
                      id="driver_profile_date_of_birth"
                      name="driver_profile_date_of_birth"
                      type="date"
                      value={formData.driver_profile_date_of_birth || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="street_address">Street Address</Label>
                    <Input
                      id="street_address"
                      name="street_address"
                      value={formData.street_address || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="town">Town</Label>
                    <Input
                      id="town"
                      name="town"
                      value={formData.town || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="postal_code">Postal Code</Label>
                    <Input
                      id="postal_code"
                      name="postal_code"
                      value={formData.postal_code || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_profile_area_code">Area Code</Label>
                    <Input
                      id="driver_profile_area_code"
                      name="driver_profile_area_code"
                      value={formData.driver_profile_area_code || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="own_transport">Own Transport</Label>
                    <select
                      id="own_transport"
                      name="own_transport"
                      value={formData.own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                    <Input
                      id="hourly_rate"
                      name="hourly_rate"
                      type="number"
                      value={formData.hourly_rate || formData.driver_profile_salary || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="basic_ppe">Basic PPE (comma-separated)</Label>
                    <Input
                      id="basic_ppe"
                      name="basic_ppe"
                      value={getArrayValue(formData.basic_ppe)}
                      onChange={(e) => handleArrayChange("basic_ppe", e.target.value)}
                      placeholder="e.g., Boots, Hard Hat, High Viz"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Driver Profile */}
            {isSectionVisible("Driver") && (
            <div id="section-driver">
              <ComponentCard title="Driver Profile">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="driver_years_experience">Years of Experience</Label>
                    <Input
                      id="driver_years_experience"
                      name="driver_years_experience"
                      value={formData.driver_years_experience || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_competency_level">Competency Level</Label>
                    <Input
                      id="driver_competency_level"
                      name="driver_competency_level"
                      value={formData.driver_competency_level || ""}
                      onChange={handleInputChange}
                      placeholder="e.g., A0, A1, A2, A3, A4"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="driver_license_class">License Classes (comma-separated)</Label>
                    <Input
                      id="driver_license_class"
                      name="driver_license_class"
                      value={getArrayValue(formData.driver_license_class)}
                      onChange={(e) => handleArrayChange("driver_license_class", e.target.value)}
                      placeholder="e.g., Class 1, Class 2, Class 4"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="driver_experience">Driver Experience (comma-separated)</Label>
                    <Input
                      id="driver_experience"
                      name="driver_experience"
                      value={getArrayValue(formData.driver_experience)}
                      onChange={(e) => handleArrayChange("driver_experience", e.target.value)}
                      placeholder="e.g., Container / Scully Work, Forklift Licence"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="driver_industry_experience">Industry Experience (comma-separated)</Label>
                    <Input
                      id="driver_industry_experience"
                      name="driver_industry_experience"
                      value={getArrayValue(formData.driver_industry_experience)}
                      onChange={(e) => handleArrayChange("driver_industry_experience", e.target.value)}
                      placeholder="e.g., Linehaul, Construction"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="driver_gearbox_experience">Gearbox Experience (comma-separated)</Label>
                    <Input
                      id="driver_gearbox_experience"
                      name="driver_gearbox_experience"
                      value={getArrayValue(formData.driver_gearbox_experience)}
                      onChange={(e) => handleArrayChange("driver_gearbox_experience", e.target.value)}
                      placeholder="e.g., Auto & Manual"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="driver_construction_experience">Construction Experience (comma-separated)</Label>
                    <Input
                      id="driver_construction_experience"
                      name="driver_construction_experience"
                      value={getArrayValue(formData.driver_construction_experience)}
                      onChange={(e) => handleArrayChange("driver_construction_experience", e.target.value)}
                      placeholder="e.g., Site Safe, Hiab / Crane Operator"
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_work_history_company_1">Work History Company 1</Label>
                    <Input
                      id="driver_work_history_company_1"
                      name="driver_work_history_company_1"
                      value={formData.driver_work_history_company_1 || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="driver_work_history_company_2">Work History Company 2</Label>
                    <Input
                      id="driver_work_history_company_2"
                      name="driver_work_history_company_2"
                      value={formData.driver_work_history_company_2 || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Warehouse Profile */}
            {isSectionVisible("Warehouse") && (
            <div id="section-warehouse">
              <ComponentCard title="Warehouse Profile">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="wh_years_experience">Years Experience</Label>
                    <Input
                      id="wh_years_experience"
                      name="wh_years_experience"
                      value={formData.wh_years_experience || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="wh_competency_level">Competency Level</Label>
                    <Input
                      id="wh_competency_level"
                      name="wh_competency_level"
                      value={formData.wh_competency_level || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="wh_competencies">Competencies (comma-separated)</Label>
                    <Input
                      id="wh_competencies"
                      name="wh_competencies"
                      value={getArrayValue(formData.wh_competencies)}
                      onChange={(e) => handleArrayChange("wh_competencies", e.target.value)}
                      placeholder="e.g., Furniture Removal, Pick Packing"
                    />
                  </div>

                  <div>
                    <Label htmlFor="wh_forklift_license">Forklift License</Label>
                    <select
                      id="wh_forklift_license"
                      name="wh_forklift_license"
                      value={formData.wh_forklift_license || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="wh_years_forklift_experience">Years Forklift Experience</Label>
                    <Input
                      id="wh_years_forklift_experience"
                      name="wh_years_forklift_experience"
                      value={formData.wh_years_forklift_experience || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="wh_forklift_endorsements">Forklift Endorsements (comma-separated)</Label>
                    <Input
                      id="wh_forklift_endorsements"
                      name="wh_forklift_endorsements"
                      value={getArrayValue(formData.wh_forklift_endorsements)}
                      onChange={(e) => handleArrayChange("wh_forklift_endorsements", e.target.value)}
                      placeholder="e.g., OSH Certificate"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="wh_forklift_types">Forklift Types (comma-separated)</Label>
                    <Input
                      id="wh_forklift_types"
                      name="wh_forklift_types"
                      value={getArrayValue(formData.wh_forklift_types)}
                      onChange={(e) => handleArrayChange("wh_forklift_types", e.target.value)}
                      placeholder="e.g., Counterbalance, Reach"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Physical Fitness Assessment */}
            {isSectionVisible("Physical") && (
            <div id="section-physical">
              <ComponentCard title="Physical Fitness Assessment (IEA)">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="iea_physically_fit">Physically Fit</Label>
                    <select
                      id="iea_physically_fit"
                      name="iea_physically_fit"
                      value={formData.iea_physically_fit || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="iea_max_lift">Max Lift</Label>
                    <Input
                      id="iea_max_lift"
                      name="iea_max_lift"
                      value={formData.iea_max_lift || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="iea_injury_notes">Injury Notes</Label>
                    <textarea
                      id="iea_injury_notes"
                      name="iea_injury_notes"
                      value={formData.iea_injury_notes || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                      rows={3}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Traffic Management */}
            {isSectionVisible("Traffic Mgmt") && (
            <div id="section-traffic-mgmt">
              <ComponentCard title="Traffic Management">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <Label htmlFor="tm_experience">Experience (comma-separated)</Label>
                    <Input
                      id="tm_experience"
                      name="tm_experience"
                      value={getArrayValue(formData.tm_experience)}
                      onChange={(e) => handleArrayChange("tm_experience", e.target.value)}
                      placeholder="e.g., Unqualified Traffic Controller, TMO"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Roller Operator */}
            {isSectionVisible("Roller") && (
            <div id="section-roller">
              <ComponentCard title="Roller Operator Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="roller_name">Name</Label>
                    <Input
                      id="roller_name"
                      name="roller_name"
                      value={formData.roller_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="roller_date">Date</Label>
                    <Input
                      id="roller_date"
                      name="roller_date"
                      type="date"
                      value={formData.roller_date || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="roller_years_on_machine">Years on Machine</Label>
                    <Input
                      id="roller_years_on_machine"
                      name="roller_years_on_machine"
                      value={formData.roller_years_on_machine || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="roller_competency_level">Competency Level</Label>
                    <Input
                      id="roller_competency_level"
                      name="roller_competency_level"
                      value={formData.roller_competency_level || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_types">Roller Types (comma-separated)</Label>
                    <Input
                      id="roller_types"
                      name="roller_types"
                      value={getArrayValue(formData.roller_types)}
                      onChange={(e) => handleArrayChange("roller_types", e.target.value)}
                      placeholder="e.g., Double Drum, 3 Point Static"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_drum_types">Drum Types (comma-separated)</Label>
                    <Input
                      id="roller_drum_types"
                      name="roller_drum_types"
                      value={getArrayValue(formData.roller_drum_types)}
                      onChange={(e) => handleArrayChange("roller_drum_types", e.target.value)}
                      placeholder="e.g., Smooth Drum, Multi Wheel"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_makes">Makes (comma-separated)</Label>
                    <Input
                      id="roller_makes"
                      name="roller_makes"
                      value={getArrayValue(formData.roller_makes)}
                      onChange={(e) => handleArrayChange("roller_makes", e.target.value)}
                      placeholder="e.g., CAT, Dynapac, Other"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_knowledge">Knowledge (comma-separated)</Label>
                    <Input
                      id="roller_knowledge"
                      name="roller_knowledge"
                      value={getArrayValue(formData.roller_knowledge)}
                      onChange={(e) => handleArrayChange("roller_knowledge", e.target.value)}
                      placeholder="e.g., Vibe Roll to Set Lift Height"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_sop">Safe Operating Procedures (comma-separated)</Label>
                    <Input
                      id="roller_sop"
                      name="roller_sop"
                      value={getArrayValue(formData.roller_sop)}
                      onChange={(e) => handleArrayChange("roller_sop", e.target.value)}
                      placeholder="e.g., Set up Plant Operating Zone"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="roller_specialised">Specialised Skills (comma-separated)</Label>
                    <Input
                      id="roller_specialised"
                      name="roller_specialised"
                      value={getArrayValue(formData.roller_specialised)}
                      onChange={(e) => handleArrayChange("roller_specialised", e.target.value)}
                      placeholder="e.g., Overlap Passes, Use of MDNN / Nuke"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Dump Truck Operator */}
            {isSectionVisible("Dump Truck") && (
            <div id="section-dump-truck">
              <ComponentCard title="Dump Truck Operator Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dump_name">Name</Label>
                    <Input
                      id="dump_name"
                      name="dump_name"
                      value={formData.dump_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="dump_date">Date</Label>
                    <Input
                      id="dump_date"
                      name="dump_date"
                      type="date"
                      value={formData.dump_date || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="dump_years_on_trucks">Years on Trucks</Label>
                    <Input
                      id="dump_years_on_trucks"
                      name="dump_years_on_trucks"
                      value={formData.dump_years_on_trucks || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="dump_competency_level">Competency Level</Label>
                    <Input
                      id="dump_competency_level"
                      name="dump_competency_level"
                      value={formData.dump_competency_level || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_types">Truck Types (comma-separated)</Label>
                    <Input
                      id="dump_types"
                      name="dump_types"
                      value={getArrayValue(formData.dump_types)}
                      onChange={(e) => handleArrayChange("dump_types", e.target.value)}
                      placeholder="e.g., Articulated Dump Truck (ADT)"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_sizes">Truck Sizes (comma-separated)</Label>
                    <Input
                      id="dump_sizes"
                      name="dump_sizes"
                      value={getArrayValue(formData.dump_sizes)}
                      onChange={(e) => handleArrayChange("dump_sizes", e.target.value)}
                      placeholder="e.g., 10–20 Ton, 30–40 Ton"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_makes">Makes (comma-separated)</Label>
                    <Input
                      id="dump_makes"
                      name="dump_makes"
                      value={getArrayValue(formData.dump_makes)}
                      onChange={(e) => handleArrayChange("dump_makes", e.target.value)}
                      placeholder="e.g., Hydrema, Moxy, Volvo"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_knowledge">Knowledge (comma-separated)</Label>
                    <Input
                      id="dump_knowledge"
                      name="dump_knowledge"
                      value={getArrayValue(formData.dump_knowledge)}
                      onChange={(e) => handleArrayChange("dump_knowledge", e.target.value)}
                      placeholder="e.g., Place / Spread Material to Height"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_site_mgmt">Site Management (comma-separated)</Label>
                    <Input
                      id="dump_site_mgmt"
                      name="dump_site_mgmt"
                      value={getArrayValue(formData.dump_site_mgmt)}
                      onChange={(e) => handleArrayChange("dump_site_mgmt", e.target.value)}
                      placeholder="e.g., Load to Stockpile"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_env">Environment (comma-separated)</Label>
                    <Input
                      id="dump_env"
                      name="dump_env"
                      value={getArrayValue(formData.dump_env)}
                      onChange={(e) => handleArrayChange("dump_env", e.target.value)}
                      placeholder="e.g., DB Construction"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="dump_sop">Safe Operating Procedures (comma-separated)</Label>
                    <Input
                      id="dump_sop"
                      name="dump_sop"
                      value={getArrayValue(formData.dump_sop)}
                      onChange={(e) => handleArrayChange("dump_sop", e.target.value)}
                      placeholder="e.g., Flag Wide / Over-Dim Load"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Digger/Excavator Operator */}
            {isSectionVisible("Digger") && (
            <div id="section-digger">
              <ComponentCard title="Digger / Excavator Operator Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="digger_name">Name</Label>
                    <Input
                      id="digger_name"
                      name="digger_name"
                      value={formData.digger_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="digger_date">Date</Label>
                    <Input
                      id="digger_date"
                      name="digger_date"
                      type="date"
                      value={formData.digger_date || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="digger_years_on_machine">Years on Machine</Label>
                    <Input
                      id="digger_years_on_machine"
                      name="digger_years_on_machine"
                      value={formData.digger_years_on_machine || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="digger_competency_level">Competency Level</Label>
                    <Input
                      id="digger_competency_level"
                      name="digger_competency_level"
                      value={formData.digger_competency_level || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="digger_types">Digger Types (comma-separated)</Label>
                    <Input
                      id="digger_types"
                      name="digger_types"
                      value={getArrayValue(formData.digger_types)}
                      onChange={(e) => handleArrayChange("digger_types", e.target.value)}
                      placeholder="e.g., Back Hoe, Rock Bucket"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="digger_size">Sizes (comma-separated)</Label>
                    <Input
                      id="digger_size"
                      name="digger_size"
                      value={getArrayValue(formData.digger_size)}
                      onChange={(e) => handleArrayChange("digger_size", e.target.value)}
                      placeholder="e.g., 20–35 Ton"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="digger_knowledge">Knowledge & Skills (comma-separated)</Label>
                    <Input
                      id="digger_knowledge"
                      name="digger_knowledge"
                      value={getArrayValue(formData.digger_knowledge)}
                      onChange={(e) => handleArrayChange("digger_knowledge", e.target.value)}
                      placeholder="e.g., Bulk Earthworks, Load Dumpers"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Construction/Carpentry */}
            {isSectionVisible("Construction") && (
            <div id="section-construction">
              <ComponentCard title="Construction / Carpentry Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="construction_form_name">Name</Label>
                    <Input
                      id="construction_form_name"
                      name="construction_form_name"
                      value={formData.construction_form_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="construction_form_date">Date</Label>
                    <Input
                      id="construction_form_date"
                      name="construction_form_date"
                      type="date"
                      value={formData.construction_form_date || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="construction_years_in_trade">Years in Trade</Label>
                    <Input
                      id="construction_years_in_trade"
                      name="construction_years_in_trade"
                      value={formData.construction_years_in_trade || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="construction_competency_level">Competency Level</Label>
                    <Input
                      id="construction_competency_level"
                      name="construction_competency_level"
                      value={formData.construction_competency_level || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="construction_tools">Tools (comma-separated)</Label>
                    <Input
                      id="construction_tools"
                      name="construction_tools"
                      value={getArrayValue(formData.construction_tools)}
                      onChange={(e) => handleArrayChange("construction_tools", e.target.value)}
                      placeholder="e.g., Impact Driver, Belt Sander"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="construction_experience">Experience (comma-separated)</Label>
                    <Input
                      id="construction_experience"
                      name="construction_experience"
                      value={getArrayValue(formData.construction_experience)}
                      onChange={(e) => handleArrayChange("construction_experience", e.target.value)}
                      placeholder="e.g., Foundation / Excavation Set Out"
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* FOH Hospitality - Continued in next message due to length */}
            {isSectionVisible("FOH") && (
            <div id="section-foh">
              <ComponentCard title="Front of House (FOH) Hospitality">
                <div className="space-y-6">
                  {/* Basic FOH Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="foh_form_name">Name</Label>
                      <Input
                        id="foh_form_name"
                        name="foh_form_name"
                        value={formData.foh_form_name || ""}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <Label htmlFor="foh_form_date">Date</Label>
                      <Input
                        id="foh_form_date"
                        name="foh_form_date"
                        type="date"
                        value={formData.foh_form_date || ""}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <Label htmlFor="foh_years_in_trade">Years in Trade</Label>
                      <Input
                        id="foh_years_in_trade"
                        name="foh_years_in_trade"
                        value={formData.foh_years_in_trade || ""}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div>
                      <Label htmlFor="foh_competency_level">Competency Level</Label>
                      <Input
                        id="foh_competency_level"
                        name="foh_competency_level"
                        value={formData.foh_competency_level || ""}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="foh_uniform">Uniform Requirements (comma-separated)</Label>
                      <Input
                        id="foh_uniform"
                        name="foh_uniform"
                        value={getArrayValue(formData.foh_uniform)}
                        onChange={(e) => handleArrayChange("foh_uniform", e.target.value)}
                        placeholder="e.g., Black dress pants, Hair tied up"
                      />
                    </div>
                  </div>

                  {/* Barista Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Barista Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="barista_how_long">How Long</Label>
                        <Input
                          id="barista_how_long"
                          name="barista_how_long"
                          value={formData.barista_how_long || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="barista_volume">Volume</Label>
                        <Input
                          id="barista_volume"
                          name="barista_volume"
                          value={formData.barista_volume || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="barista_env">Environment</Label>
                        <Input
                          id="barista_env"
                          name="barista_env"
                          value={formData.barista_env || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="barista_coffee_art">Coffee Art</Label>
                        <select
                          id="barista_coffee_art"
                          name="barista_coffee_art"
                          value={formData.barista_coffee_art || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="barista_grinder">Grinder</Label>
                        <select
                          id="barista_grinder"
                          name="barista_grinder"
                          value={formData.barista_grinder || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="barista_pos">POS</Label>
                        <select
                          id="barista_pos"
                          name="barista_pos"
                          value={formData.barista_pos || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Bar Staff Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Bar Staff Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="bar_staff_env">Environment</Label>
                        <Input
                          id="bar_staff_env"
                          name="bar_staff_env"
                          value={formData.bar_staff_env || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="bar_staff_cocktail">Cocktail</Label>
                        <select
                          id="bar_staff_cocktail"
                          name="bar_staff_cocktail"
                          value={formData.bar_staff_cocktail || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="bar_staff_licensing">Licensing</Label>
                        <select
                          id="bar_staff_licensing"
                          name="bar_staff_licensing"
                          value={formData.bar_staff_licensing || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="bar_staff_pos">POS</Label>
                        <select
                          id="bar_staff_pos"
                          name="bar_staff_pos"
                          value={formData.bar_staff_pos || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="bar_staff_tools">Tools (comma-separated)</Label>
                        <Input
                          id="bar_staff_tools"
                          name="bar_staff_tools"
                          value={getArrayValue(formData.bar_staff_tools)}
                          onChange={(e) => handleArrayChange("bar_staff_tools", e.target.value)}
                          placeholder="e.g., Speed pourers, Nip pourers"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Duty Manager Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Duty Manager Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="duty_manager_cert_no">Certificate Number</Label>
                        <Input
                          id="duty_manager_cert_no"
                          name="duty_manager_cert_no"
                          value={formData.duty_manager_cert_no || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="duty_manager_license_held_for">License Held For</Label>
                        <Input
                          id="duty_manager_license_held_for"
                          name="duty_manager_license_held_for"
                          value={formData.duty_manager_license_held_for || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="duty_manager_work_history">Work History</Label>
                        <Input
                          id="duty_manager_work_history"
                          name="duty_manager_work_history"
                          value={formData.duty_manager_work_history || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="duty_manager_licensing">Licensing</Label>
                        <select
                          id="duty_manager_licensing"
                          name="duty_manager_licensing"
                          value={formData.duty_manager_licensing || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Restaurant Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Restaurant Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="restaurant_work_history">Work History</Label>
                        <Input
                          id="restaurant_work_history"
                          name="restaurant_work_history"
                          value={formData.restaurant_work_history || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="restaurant_silver_service">Silver Service</Label>
                        <select
                          id="restaurant_silver_service"
                          name="restaurant_silver_service"
                          value={formData.restaurant_silver_service || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="restaurant_tables">Tables</Label>
                        <Input
                          id="restaurant_tables"
                          name="restaurant_tables"
                          value={formData.restaurant_tables || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="restaurant_wine_service">Wine Service</Label>
                        <select
                          id="restaurant_wine_service"
                          name="restaurant_wine_service"
                          value={formData.restaurant_wine_service || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Cafe Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Cafe Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="cafe_can_make_coffee">Can Make Coffee</Label>
                        <select
                          id="cafe_can_make_coffee"
                          name="cafe_can_make_coffee"
                          value={formData.cafe_can_make_coffee || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="cafe_roles">Roles</Label>
                        <Input
                          id="cafe_roles"
                          name="cafe_roles"
                          value={formData.cafe_roles || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="cafe_food_prep">Food Prep</Label>
                        <select
                          id="cafe_food_prep"
                          name="cafe_food_prep"
                          value={formData.cafe_food_prep || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Event Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Event Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="event_work_history">Work History</Label>
                        <Input
                          id="event_work_history"
                          name="event_work_history"
                          value={formData.event_work_history || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="event_roles">Roles</Label>
                        <Input
                          id="event_roles"
                          name="event_roles"
                          value={formData.event_roles || ""}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* BOH Hospitality */}
            {isSectionVisible("BOH") && (
            <div id="section-boh">
              <ComponentCard title="Back of House (BOH) Hospitality">
                <div className="space-y-6">
                  {/* Basic BOH Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="boh_competency_level">Competency Level</Label>
                      <Input
                        id="boh_competency_level"
                        name="boh_competency_level"
                        value={formData.boh_competency_level || ""}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="boh_uniform">BOH Uniform Requirements (comma-separated)</Label>
                      <Input
                        id="boh_uniform"
                        name="boh_uniform"
                        value={getArrayValue(formData.boh_uniform)}
                        onChange={(e) => handleArrayChange("boh_uniform", e.target.value)}
                        placeholder="e.g., Black pants, Hair tied back"
                      />
                    </div>
                  </div>

                  {/* Chef Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Chef Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="chef_years">Years</Label>
                        <Input
                          id="chef_years"
                          name="chef_years"
                          value={formData.chef_years || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="chef_qualified">Qualified</Label>
                        <Input
                          id="chef_qualified"
                          name="chef_qualified"
                          value={formData.chef_qualified || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="chef_work_history">Work History</Label>
                        <Input
                          id="chef_work_history"
                          name="chef_work_history"
                          value={formData.chef_work_history || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="chef_styles">Cooking Styles</Label>
                        <Input
                          id="chef_styles"
                          name="chef_styles"
                          value={formData.chef_styles || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="chef_dietary">Dietary</Label>
                        <Input
                          id="chef_dietary"
                          name="chef_dietary"
                          value={formData.chef_dietary || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="chef_own_knives">Own Knives</Label>
                        <select
                          id="chef_own_knives"
                          name="chef_own_knives"
                          value={formData.chef_own_knives || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="chef_sole_charge">Sole Charge</Label>
                        <select
                          id="chef_sole_charge"
                          name="chef_sole_charge"
                          value={formData.chef_sole_charge || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="chef_happy_dishes">Happy with Dishes</Label>
                        <select
                          id="chef_happy_dishes"
                          name="chef_happy_dishes"
                          value={formData.chef_happy_dishes || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <Label htmlFor="chef_uniform">Chef Uniform (comma-separated)</Label>
                        <Input
                          id="chef_uniform"
                          name="chef_uniform"
                          value={getArrayValue(formData.chef_uniform)}
                          onChange={(e) => handleArrayChange("chef_uniform", e.target.value)}
                          placeholder="e.g., Chef Jacket, Chef Pants"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Catering Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Catering Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="catering_experience">Experience</Label>
                        <Input
                          id="catering_experience"
                          name="catering_experience"
                          value={formData.catering_experience || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="catering_food_prep">Food Prep</Label>
                        <select
                          id="catering_food_prep"
                          name="catering_food_prep"
                          value={formData.catering_food_prep || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="catering_cooked_for_service">Cooked for Service</Label>
                        <select
                          id="catering_cooked_for_service"
                          name="catering_cooked_for_service"
                          value={formData.catering_cooked_for_service || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="catering_manage_section">Manage Section</Label>
                        <select
                          id="catering_manage_section"
                          name="catering_manage_section"
                          value={formData.catering_manage_section || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="catering_happy_dishes">Happy with Dishes</Label>
                        <select
                          id="catering_happy_dishes"
                          name="catering_happy_dishes"
                          value={formData.catering_happy_dishes || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Kitchen Hand Section */}
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-3">Kitchen Hand Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="kh_experienced">Experienced</Label>
                        <select
                          id="kh_experienced"
                          name="kh_experienced"
                          value={formData.kh_experienced || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div>
                        <Label htmlFor="kh_work_history">Work History</Label>
                        <Input
                          id="kh_work_history"
                          name="kh_work_history"
                          value={formData.kh_work_history || ""}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div>
                        <Label htmlFor="kh_understands_role">Understands Role</Label>
                        <select
                          id="kh_understands_role"
                          name="kh_understands_role"
                          value={formData.kh_understands_role || ""}
                          onChange={handleInputChange}
                          className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                        >
                          <option value="">Select...</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Welder/Fabricator */}
            {isSectionVisible("Welder") && (
            <div id="section-welder">
              <ComponentCard title="Welder & Fabricator Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="welder_technical">Technical Skills (comma-separated)</Label>
                    <Input
                      id="welder_technical"
                      name="welder_technical"
                      value={getArrayValue(formData.welder_technical)}
                      onChange={(e) => handleArrayChange("welder_technical", e.target.value)}
                      placeholder="e.g., Welding processes (MIG, TIG, etc.)"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="welder_safety">Safety Skills (comma-separated)</Label>
                    <Input
                      id="welder_safety"
                      name="welder_safety"
                      value={getArrayValue(formData.welder_safety)}
                      onChange={(e) => handleArrayChange("welder_safety", e.target.value)}
                      placeholder="e.g., Quality control & weld inspection"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="welder_soft_skills">Soft Skills (comma-separated)</Label>
                    <Input
                      id="welder_soft_skills"
                      name="welder_soft_skills"
                      value={getArrayValue(formData.welder_soft_skills)}
                      onChange={(e) => handleArrayChange("welder_soft_skills", e.target.value)}
                      placeholder="e.g., Attention to detail & precision"
                    />
                  </div>

                  <div>
                    <Label htmlFor="welder_own_transport">Own Transport</Label>
                    <select
                      id="welder_own_transport"
                      name="welder_own_transport"
                      value={formData.welder_own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="welder_competency">Competency Level</Label>
                    <Input
                      id="welder_competency"
                      name="welder_competency"
                      value={formData.welder_competency || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="welder_ppe">PPE (comma-separated)</Label>
                    <Input
                      id="welder_ppe"
                      name="welder_ppe"
                      value={getArrayValue(formData.welder_ppe)}
                      onChange={(e) => handleArrayChange("welder_ppe", e.target.value)}
                      placeholder="e.g., Boots, Glasses"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="welder_places_done">Places Done</Label>
                    <Input
                      id="welder_places_done"
                      name="welder_places_done"
                      value={formData.welder_places_done || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* CNC Operator */}
            {isSectionVisible("CNC") && (
            <div id="section-cnc">
              <ComponentCard title="CNC Machine Operator Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="cnc_technical">Technical Skills (comma-separated)</Label>
                    <Input
                      id="cnc_technical"
                      name="cnc_technical"
                      value={getArrayValue(formData.cnc_technical)}
                      onChange={(e) => handleArrayChange("cnc_technical", e.target.value)}
                      placeholder="e.g., Machine Setup and Operation"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cnc_safety">Safety Skills (comma-separated)</Label>
                    <Input
                      id="cnc_safety"
                      name="cnc_safety"
                      value={getArrayValue(formData.cnc_safety)}
                      onChange={(e) => handleArrayChange("cnc_safety", e.target.value)}
                      placeholder="e.g., Adherence to Machine Safety Procedures"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cnc_soft_skills">Soft Skills (comma-separated)</Label>
                    <Input
                      id="cnc_soft_skills"
                      name="cnc_soft_skills"
                      value={getArrayValue(formData.cnc_soft_skills)}
                      onChange={(e) => handleArrayChange("cnc_soft_skills", e.target.value)}
                      placeholder="e.g., Attention to Detail and Precision"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cnc_own_transport">Own Transport</Label>
                    <select
                      id="cnc_own_transport"
                      name="cnc_own_transport"
                      value={formData.cnc_own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="cnc_competency">Competency Level</Label>
                    <Input
                      id="cnc_competency"
                      name="cnc_competency"
                      value={formData.cnc_competency || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cnc_ppe">PPE (comma-separated)</Label>
                    <Input
                      id="cnc_ppe"
                      name="cnc_ppe"
                      value={getArrayValue(formData.cnc_ppe)}
                      onChange={(e) => handleArrayChange("cnc_ppe", e.target.value)}
                      placeholder="e.g., Boots, Earmuffs, Gloves"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cnc_places_done">Places Done</Label>
                    <Input
                      id="cnc_places_done"
                      name="cnc_places_done"
                      value={formData.cnc_places_done || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Drain Layer */}
            {isSectionVisible("Drain Layer") && (
            <div id="section-drain-layer">
              <ComponentCard title="Drain Layer Labourer">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="drain_core_duties">Core Duties (comma-separated)</Label>
                    <Input
                      id="drain_core_duties"
                      name="drain_core_duties"
                      value={getArrayValue(formData.drain_core_duties)}
                      onChange={(e) => handleArrayChange("drain_core_duties", e.target.value)}
                      placeholder="e.g., Digging trenches and holes"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="drain_knowledge">Knowledge (comma-separated)</Label>
                    <Input
                      id="drain_knowledge"
                      name="drain_knowledge"
                      value={getArrayValue(formData.drain_knowledge)}
                      onChange={(e) => handleArrayChange("drain_knowledge", e.target.value)}
                      placeholder="e.g., Knowledge of basic construction"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="drain_safety">Safety Skills (comma-separated)</Label>
                    <Input
                      id="drain_safety"
                      name="drain_safety"
                      value={getArrayValue(formData.drain_safety)}
                      onChange={(e) => handleArrayChange("drain_safety", e.target.value)}
                      placeholder="e.g., Correct use of PPE"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="drain_soft_skills">Soft Skills (comma-separated)</Label>
                    <Input
                      id="drain_soft_skills"
                      name="drain_soft_skills"
                      value={getArrayValue(formData.drain_soft_skills)}
                      onChange={(e) => handleArrayChange("drain_soft_skills", e.target.value)}
                      placeholder="e.g., Strong communication and teamwork"
                    />
                  </div>

                  <div>
                    <Label htmlFor="drain_own_transport">Own Transport</Label>
                    <select
                      id="drain_own_transport"
                      name="drain_own_transport"
                      value={formData.drain_own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="drain_competency">Competency Level</Label>
                    <Input
                      id="drain_competency"
                      name="drain_competency"
                      value={formData.drain_competency || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="drain_ppe">PPE (comma-separated)</Label>
                    <Input
                      id="drain_ppe"
                      name="drain_ppe"
                      value={getArrayValue(formData.drain_ppe)}
                      onChange={(e) => handleArrayChange("drain_ppe", e.target.value)}
                      placeholder="e.g., Hard Hat, Gloves, Glasses"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="drain_places_done">Places Done</Label>
                    <Input
                      id="drain_places_done"
                      name="drain_places_done"
                      value={formData.drain_places_done || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Concrete Labor */}
            {isSectionVisible("Concrete") && (
            <div id="section-concrete">
              <ComponentCard title="Concrete Skilled Labour">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="concrete_name">Name</Label>
                    <Input
                      id="concrete_name"
                      name="concrete_name"
                      value={formData.concrete_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <Label htmlFor="concrete_date">Date</Label>
                    <Input
                      id="concrete_date"
                      name="concrete_date"
                      type="date"
                      value={formData.concrete_date || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_knowledge">Knowledge (comma-separated)</Label>
                    <Input
                      id="concrete_knowledge"
                      name="concrete_knowledge"
                      value={getArrayValue(formData.concrete_knowledge)}
                      onChange={(e) => handleArrayChange("concrete_knowledge", e.target.value)}
                      placeholder="e.g., Knows types of concrete"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_prep_formwork">Prep & Formwork (comma-separated)</Label>
                    <Input
                      id="concrete_prep_formwork"
                      name="concrete_prep_formwork"
                      value={getArrayValue(formData.concrete_prep_formwork)}
                      onChange={(e) => handleArrayChange("concrete_prep_formwork", e.target.value)}
                      placeholder="e.g., Places and ties reinforcement properly"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_finishing">Finishing (comma-separated)</Label>
                    <Input
                      id="concrete_finishing"
                      name="concrete_finishing"
                      value={getArrayValue(formData.concrete_finishing)}
                      onChange={(e) => handleArrayChange("concrete_finishing", e.target.value)}
                      placeholder="e.g., Applies floated/trowelled finish"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_hs">Health & Safety (comma-separated)</Label>
                    <Input
                      id="concrete_hs"
                      name="concrete_hs"
                      value={getArrayValue(formData.concrete_hs)}
                      onChange={(e) => handleArrayChange("concrete_hs", e.target.value)}
                      placeholder="e.g., Follows safe work practices"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_quality">Quality (comma-separated)</Label>
                    <Input
                      id="concrete_quality"
                      name="concrete_quality"
                      value={getArrayValue(formData.concrete_quality)}
                      onChange={(e) => handleArrayChange("concrete_quality", e.target.value)}
                      placeholder="e.g., Identifies and corrects defects"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_comments">Comments</Label>
                    <textarea
                      id="concrete_comments"
                      name="concrete_comments"
                      value={formData.concrete_comments || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="concrete_own_transport">Own Transport</Label>
                    <select
                      id="concrete_own_transport"
                      name="concrete_own_transport"
                      value={formData.concrete_own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="concrete_competency">Competency Level</Label>
                    <Input
                      id="concrete_competency"
                      name="concrete_competency"
                      value={formData.concrete_competency || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_ppe">PPE (comma-separated)</Label>
                    <Input
                      id="concrete_ppe"
                      name="concrete_ppe"
                      value={getArrayValue(formData.concrete_ppe)}
                      onChange={(e) => handleArrayChange("concrete_ppe", e.target.value)}
                      placeholder="e.g., Boots, Gloves"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="concrete_places_done">Places Done</Label>
                    <Input
                      id="concrete_places_done"
                      name="concrete_places_done"
                      value={formData.concrete_places_done || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Cleaner */}
            {isSectionVisible("Cleaner") && (
            <div id="section-cleaner">
              <ComponentCard title="Cleaner Competency">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cleaner_name">Name</Label>
                    <Input
                      id="cleaner_name"
                      name="cleaner_name"
                      value={formData.cleaner_name || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_knowledge">Knowledge (comma-separated)</Label>
                    <Input
                      id="cleaner_knowledge"
                      name="cleaner_knowledge"
                      value={getArrayValue(formData.cleaner_knowledge)}
                      onChange={(e) => handleArrayChange("cleaner_knowledge", e.target.value)}
                      placeholder="e.g., Knows cleaning products and safe use"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_techniques">Techniques (comma-separated)</Label>
                    <Input
                      id="cleaner_techniques"
                      name="cleaner_techniques"
                      value={getArrayValue(formData.cleaner_techniques)}
                      onChange={(e) => handleArrayChange("cleaner_techniques", e.target.value)}
                      placeholder="e.g., Cleans and sanitizes bathrooms and kitchens"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_waste">Waste Management (comma-separated)</Label>
                    <Input
                      id="cleaner_waste"
                      name="cleaner_waste"
                      value={getArrayValue(formData.cleaner_waste)}
                      onChange={(e) => handleArrayChange("cleaner_waste", e.target.value)}
                      placeholder="e.g., Collects and disposes of rubbish correctly"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_hs">Health & Safety (comma-separated)</Label>
                    <Input
                      id="cleaner_hs"
                      name="cleaner_hs"
                      value={getArrayValue(formData.cleaner_hs)}
                      onChange={(e) => handleArrayChange("cleaner_hs", e.target.value)}
                      placeholder="e.g., Handles chemicals safely"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_efficiency">Efficiency (comma-separated)</Label>
                    <Input
                      id="cleaner_efficiency"
                      name="cleaner_efficiency"
                      value={getArrayValue(formData.cleaner_efficiency)}
                      onChange={(e) => handleArrayChange("cleaner_efficiency", e.target.value)}
                      placeholder="e.g., Completes tasks on time"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cleaner_own_transport">Own Transport</Label>
                    <select
                      id="cleaner_own_transport"
                      name="cleaner_own_transport"
                      value={formData.cleaner_own_transport || ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                    >
                      <option value="">Select...</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="cleaner_competency">Competency Level</Label>
                    <Input
                      id="cleaner_competency"
                      name="cleaner_competency"
                      value={formData.cleaner_competency || ""}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_ppe">PPE (comma-separated)</Label>
                    <Input
                      id="cleaner_ppe"
                      name="cleaner_ppe"
                      value={getArrayValue(formData.cleaner_ppe)}
                      onChange={(e) => handleArrayChange("cleaner_ppe", e.target.value)}
                      placeholder="e.g., Boots, Hard Hat"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label htmlFor="cleaner_places_done">Places Done</Label>
                    <Input
                      id="cleaner_places_done"
                      name="cleaner_places_done"
                      value={formData.cleaner_places_done || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}

            {/* Documents */}
            {isSectionVisible("Documents") && (
            <div id="section-documents">
              <ComponentCard title="Documents">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="candidate_image">Profile Photo</Label>
                    <input
                      type="file"
                      id="candidate_image"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileChange("candidate_image", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.candidate_image && !files.candidate_image && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.candidate_image).split("/").pop()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="driver_license_front">Driver's License (Front)</Label>
                    <input
                      type="file"
                      id="driver_license_front"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileChange("driver_license_front", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.driver_license_front && !files.driver_license_front && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.driver_license_front).split("/").pop()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="driver_license_back">Driver's License (Back)</Label>
                    <input
                      type="file"
                      id="driver_license_back"
                      accept="image/*"
                      onChange={(e) =>
                        handleFileChange("driver_license_back", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.driver_license_back && !files.driver_license_back && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.driver_license_back).split("/").pop()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="visa_upload">Visa</Label>
                    <input
                      type="file"
                      id="visa_upload"
                      accept="image/*,application/pdf"
                      onChange={(e) =>
                        handleFileChange("visa_upload", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.visa_upload && !files.visa_upload && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.visa_upload).split("/").pop()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="candidate_cv">CV/Resume</Label>
                    <input
                      type="file"
                      id="candidate_cv"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) =>
                        handleFileChange("candidate_cv", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.candidate_cv && !files.candidate_cv && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.candidate_cv).split("/").pop()}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="passport_or_birth_cert">Passport / Birth Certificate</Label>
                    <input
                      type="file"
                      id="passport_or_birth_cert"
                      accept="image/*,application/pdf"
                      onChange={(e) =>
                        handleFileChange("passport_or_birth_cert", e.target.files?.[0] || null)
                      }
                      className="w-full px-3 py-2 border rounded-md"
                    />
                    {formData.passport_or_birth_cert && !files.passport_or_birth_cert && (
                      <p className="text-sm text-gray-500 mt-1">
                        Current: {String(formData.passport_or_birth_cert).split("/").pop()}
                      </p>
                    )}
                  </div>
                </div>
              </ComponentCard>
            </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? "Updating..." : "Update Submission"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSubmission;

