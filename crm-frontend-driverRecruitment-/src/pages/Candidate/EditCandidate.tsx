import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  fetchCandidateById,
  resetStatus,
  updateCandidate,
} from "../../redux/features/candidate/slice";
import { fetchCandidateRoles, postCandidateRole } from "../../redux/features/candidate/role/slice";
import { fetchCandidateClasses, postCandidateClass } from "../../redux/features/candidate/class/slice";
import { fetchCandidateAreas, postCandidateArea } from "../../redux/features/candidate/area/slice";
import { fetchCandidateIndustries, postCandidateIndustry } from "../../redux/features/candidate/industry/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import ErrorContainer from "../../components/ui/errorBox/errorContainer";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import DatePicker from "../../components/form/date-picker";
import FileUpload from "../../components/form/input/FileUpload";
import MultiSelectInputs from "../../components/form/form-elements/MultiSelectInputs";
import Checkbox from "../../components/form/input/Checkbox";
import { ChevronLeftIcon } from "../../icons";
import { Modal } from "../../components/ui/modal";
import { AlertCircle } from "react-feather";

const EditCandidate = () => {
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "";
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    currentCandidate,
    singleStatus,
    singleError,
    updateStatus,
    updateError,
    validationErrors,
  } = useAppSelector((s) => s.candidate);
  const {
    classes,
    status: classStatus,
    error: classError,
  } = useAppSelector((s) => s.candidateClass);
  const {
    areas,
    status: areaStatus,
    error: areaError,
  } = useAppSelector((s) => s.candidateArea);
  const {
    roles,
    status: roleStatus,
    error: errorStatus,
  } = useAppSelector((s) => s.candidateRole);
  const {
    industry,
    status: industryStatus,
    error: industryError,
  } = useAppSelector((s) => s.candidateIndustry);

  const [candidateImage, setCandidateImage] = useState<File | null>(null);
  const [driversLicense, setDriversLicense] = useState<File | null>(null);
  const [driversLicenseBack, setDriversLicenseBack] = useState<File | null>(
    null
  );
    const [showIndustryModal, setShowIndustryModal] = useState(false);
      const [newRoleName, setNewRoleName] = useState("");
      const [showRoleModal, setShowRoleModal] = useState(false);
  const [attachedDocument, setAttachedDocument] = useState<File[]>([]);
  const [eligibilityToWorkEvidence, setEligibilityToWorkEvidence] = useState<File[]>([]);
  const [deletedEligibilityIndexes, setDeletedEligibilityIndexes] = useState<number[]>([]);
  const [deletedDocumentIds, setDeletedDocumentIds] = useState<number[]>([]);
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [newAreaName, setNewAreaName] = useState("");
  const [showClassModal, setShowClassModal] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newIndustryName, setNewIndustryName] = useState("");
  const [candidateData, setCandidateData] = useState<any>({
    name: "",
    email: "",
    phone: "",
    availability: "",
    last_contact: null,
    area: "",
    class: "",
    hourly_rate: null,
    current_placement: "",
    item_type: "",
    path: "",
    include_in_roster: "",
    independent_contractor: false,
    opted_out_kiwisaver: false,
    moj: false,
    drug_screening: false,
    class_list_ids: [],
    area_list_ids: [],
    role_list_ids: [],
    industry_list_ids: [],
    notes: "",
    candidate_image: null,
    drivers_license: null,
    drivers_license_back: null,
    classes: [],
    areas: [],
    roles: [],
    industries: [],
    eligibility_to_work_status: "",
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchCandidateById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    dispatch(resetStatus());
    dispatch(fetchCandidateClasses());
    dispatch(fetchCandidateAreas());
    dispatch(fetchCandidateRoles());
    dispatch(fetchCandidateIndustries());
  }, [dispatch]);

  const handleClassCreate = () => {
    dispatch(postCandidateClass({ name: newClassName }))
      .unwrap()
      .then(() => {
        dispatch(fetchCandidateClasses());
        setNewClassName("");
        setShowClassModal(false);
      });
  };

  useEffect(() => {
    if (currentCandidate) {
      setCandidateData({
        name: currentCandidate.name || "",
        email: currentCandidate.email || "",
        phone: currentCandidate.phone || "",
        availability: currentCandidate.availability || "",
        last_contact: currentCandidate.last_contact || null,
        // area: currentCandidate.area || '',
        // class: currentCandidate.class || '',
        hourly_rate: currentCandidate.hourly_rate || null,
        current_placement: currentCandidate.current_placement || "",
        item_type: currentCandidate.item_type || "",
        path: currentCandidate.path || "",
        include_in_roster: currentCandidate.include_in_roster || "",
        independent_contractor:
          currentCandidate.independent_contractor || false,
        opted_out_kiwisaver: currentCandidate.opted_out_kiwisaver || false,
        moj: currentCandidate.moj || false,
        drug_screening: currentCandidate.drug_screening || false,
        class_list_ids:
          currentCandidate.classes?.map((cls) => cls.id.toString()) || [],
        area_list_ids:
          currentCandidate.areas?.map((area) => area.id.toString()) || [],
        role_list_ids:
          currentCandidate.roles?.map((role) => role.id.toString()) || [],
        industry_list_ids:
          currentCandidate.industry?.map((industry) =>
            industry.id.toString()
          ) || [],
        notes: currentCandidate.notes || "",
        candidate_image: null,
        drivers_license: null,
        eligibility_to_work_status: (currentCandidate as any).eligibility_to_work_status || "",
      });
    }
  }, [currentCandidate]);
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCandidateData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleNumberInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (/^\d*\.?\d*$/.test(value)) {
      setCandidateData((prev: any) => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setCandidateData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (name: string, date: Date | null) => {
    setCandidateData((prev: any) => ({ ...prev, [name]: date }));
  };

  const handleFileChange = (name: string, files: FileList | null) => {
    if (!files) return;

    switch (name) {
      case "candidate_image":
        setCandidateImage(files[0]);
        break;
      case "drivers_license":
        setDriversLicense(files[0]);
        break; // Added this break
      case "drivers_license_back":
        setDriversLicenseBack(files[0]);
        break;
      case "attached_documents":
        setAttachedDocument((prev) => [...prev, ...Array.from(files)]);
        break;
      case "eligibility_to_work_evidence":
        setEligibilityToWorkEvidence((prev) => [...prev, ...Array.from(files)]);
        break;
      default:
        console.warn(`Unhandled file upload case: ${name}`);
    }
  };
  const handleMultiSelectChange = (name: string, values: string[]) => {
    setCandidateData((prev: any) => ({ ...prev, [name]: values }));
  };

  const handleDeleteEligibilityDocument = (index: number) => {
    setDeletedEligibilityIndexes(prev => [...prev, index]);
  };

  const handleDeleteDocument = (documentId: number) => {
    setDeletedDocumentIds(prev => [...prev, documentId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      const formData = new FormData();

      // Append scalar fields (non-file fields)
      Object.entries(candidateData).forEach(([key, value]) => {
        if (
          key === "candidate_image" ||
          key === "drivers_license" ||
          key === "attached_document"
        )
          return;

        if (typeof value === "boolean") {
          formData.append(key, value ? "1" : "0");
        } else if (key === "last_contact" && value instanceof Date) {
          formData.append(key, value.toISOString().split("T")[0]); // Format date
        } else if (Array.isArray(value)) {
          value.forEach((item) => {
            formData.append(`${key}[]`, item);
          });
        } else if (value !== null && value !== undefined) {
          formData.append(key, value.toString());
        }
      });

      // Append files
      if (candidateImage) formData.append("candidate_image", candidateImage);
      if (driversLicense) formData.append("drivers_license", driversLicense);
      if (driversLicenseBack)
        formData.append("drivers_license_back", driversLicenseBack);

      // Append multiple files for attached_document
      if (attachedDocument) {
        attachedDocument.forEach((file) => {
          formData.append("attached_documents[]", file); // Append each file as a separate entry
        });
      }

      // Append deleted document IDs
      if (deletedDocumentIds.length > 0) {
        deletedDocumentIds.forEach((id) => {
          formData.append("deleted_document_ids[]", id.toString());
        });
      }

      // Append all eligibility to work evidence files
      eligibilityToWorkEvidence.forEach((file) => {
        formData.append("eligibility_to_work_evidence[]", file);
      });

      // Append deleted eligibility document indexes
      if (deletedEligibilityIndexes.length > 0) {
        deletedEligibilityIndexes.forEach((index) => {
          formData.append("deleted_eligibility_indexes[]", index.toString());
        });
      }

      await dispatch(updateCandidate({ id, data: formData })).unwrap();
      navigate("/candidates");
    } catch (error) {
      console.error("Failed to update candidate:", error);
    }
  };

  const classOptions = classes.map((c) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  const areaOptions = areas.map((c) => ({
    value: c.id.toString(),
    label: c.name,
  }));

  const roleOptions = roles.map((role) => ({
    value: role.id.toString(),
    label: role.name,
  }));

  const availabilityOptions = [
    { value: "casual", label: "Casual" },
    {
      value: "do not use - please read notes",
      label: "do not use - please read notes",
    },
    { value: "Needs Perm placement", label: "Needs Perm placement" },
    { value: "no", label: "No" },
    { value: "Wants full time", label: "Wants full time" },
  ];

  const includeInRosterOptions = [
    { value: "Contacted no response", label: "Contacted no response" },
    { value: "In Progress", label: "In Progress" },
    { value: "no", label: "No" },
    { value: "Worked for us before", label: "Worked for us before" },
    { value: "yes", label: "Yes" },
  ];

  const industryOptions = industry.map((industry) => ({
    value: industry.id.toString(),
    label: industry.name,
  }));

  const candidateErrorsContent = () => {
    try {
      if (validationErrors && typeof validationErrors === 'object') {
        return (
          <div>
            {updateError && <div className="mb-2">{updateError}</div>}
            <div className="mt-2">
              <p className="font-medium mb-1">Please fix the following errors:</p>
              <ul className="list-disc pl-5 space-y-1">
                {Object.entries(validationErrors).flatMap(([field, msgs]) =>
                  msgs.map((message, index) => (
                    <li key={`${field}-${index}`} className="text-sm">
                      <span className="font-medium capitalize">{field.replace('_', ' ')}:</span> {message}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        );
      }
      return updateError;
    } catch (error) {
      console.error('Error rendering validation errors:', error);
      return updateError || 'An error occurred';
    }
  };
  if (singleStatus === "loading" && !currentCandidate) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  if (singleStatus === "failed" || !currentCandidate) {
    return (
      <div className="text-red-600 p-6 text-center bg-red-50 rounded-md">
        {singleError}
      </div>
    );
  }

  const handleRemoveNewDocument = (index: number) => {
    setAttachedDocument(prev => prev.filter((_, i) => i !== index));
  };
  const eligibilityStatusOptions = [
  { value: "Permanent Resident", label: "Permanent Resident" },
  { value: "Work Visa", label: "Work Visa" },
  { value: "Citizen", label: "Citizen" },
];

  const handleAreaCreate = () => {
    dispatch(postCandidateArea({ name: newAreaName }))
      .unwrap()
      .then(() => {
        dispatch(fetchCandidateAreas());
        setNewAreaName("");
        setShowAreaModal(false);
      });
  };
  const handleRoleCreate = () => {
    dispatch(postCandidateRole({ name: newRoleName }))
      .unwrap()
      .then(() => {
        dispatch(fetchCandidateRoles());
        setNewRoleName("");
        setShowRoleModal(false);
      });
  };

    const handleIndustryCreate = () => {
      dispatch(postCandidateIndustry({ name: newIndustryName }))
        .unwrap()
        .then(() => {
          dispatch(fetchCandidateIndustries());
          setNewIndustryName("");
          setShowIndustryModal(false);
        });
    };
  
  return (
    <div>
      
      {showRoleModal && (
        <Modal
          isOpen
          onClose={() => setShowRoleModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Create New Role</h2>
            {errorStatus && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {errorStatus}
              </div>
            )}
            <Label htmlFor="newRole">Role Name</Label>
            <Input
              id="newRole"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 rounded bg-gray-200"
                onClick={() => setShowRoleModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-brand-500 text-white"
                onClick={handleRoleCreate}
              >
                {roleStatus === "loading" ? "Adding..." : "Add Role"}
              </button>
            </div>
          </div>
        </Modal>
      )}
            {showIndustryModal && (
        <Modal
          isOpen
          onClose={() => setShowIndustryModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Create New Industry</h2>
            {industryError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {industryError}
              </div>
            )}
            <Label htmlFor="newIndustry">Industry Name</Label>
            <Input
              id="newIndustry"
              value={newIndustryName}
              onChange={(e) => setNewIndustryName(e.target.value)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 rounded bg-gray-200"
                onClick={() => setShowIndustryModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-brand-500 text-white"
                onClick={handleIndustryCreate}
              >
                {industryStatus === "loading"
                  ? "Adding..."
                  : "Add Industry"}
              </button>
            </div>
          </div>
        </Modal>
      )}

            {showClassModal && (
        <Modal
          isOpen
          onClose={() => setShowClassModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Create New Class</h2>
            {classError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {classError}
              </div>
            )}
            <Label htmlFor="newClass">Class Name</Label>
            <Input
              id="newClass"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 rounded bg-gray-200"
                onClick={() => setShowClassModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-brand-500 text-white"
                onClick={handleClassCreate}
              >
                {classStatus === "loading" ? "Adding..." : "Add Class"}
              </button>
            </div>
          </div>
        </Modal>
      )}
            {showAreaModal && (
              <Modal
                isOpen
                onClose={() => setShowAreaModal(false)}
                className="max-w-md"
              >
                <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
                  <h2 className="text-lg font-semibold mb-4">Create New Area</h2>
                  {areaError && (
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                      <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                      {areaError}
                    </div>
                  )}
                  <Label htmlFor="newArea">Area Name</Label>
                  <Input
                    id="newArea"
                    value={newAreaName}
                    onChange={(e) => setNewAreaName(e.target.value)}
                  />
                  <div className="flex justify-end gap-2 mt-4">
                    <button
                      className="px-4 py-2 rounded bg-gray-200"
                      onClick={() => setShowAreaModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className="px-4 py-2 rounded bg-brand-500 text-white"
                      onClick={handleAreaCreate}
                    >
                      {areaStatus === "loading" ? "Adding..." : "Add Class"}
                    </button>
                  </div>
                </div>
              </Modal>
            )}
      
      <PageMeta
        title="Edit Candidate"
        description="Edit candidate information"
      />
      <PageBreadcrumb pageTitle="Edit Candidate" />
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ChevronLeftIcon className="w-5 h-5 mr-1" />
        Back to List
      </button>
      <ErrorContainer error={candidateErrorsContent()} />

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            <ComponentCard title="Basic Information">
              <div className="space-y-4">
                <Label htmlFor="name">Full Name*</Label>
                <Input
                  name="name"
                  id="name"
                  value={candidateData.name}
                  onChange={handleInputChange}
                  required
                />

                <Label htmlFor="email">Email*</Label>
                <Input
                  name="email"
                  id="email"
                  type="email"
                  value={candidateData.email}
                  onChange={handleInputChange}
                />

                <Label htmlFor="phone">Phone*</Label>
                <Input
                  name="phone"
                  id="phone"
                  type="tel"
                  value={candidateData.phone}
                  onChange={handleInputChange}
                />

                <Label htmlFor="availability">Availability</Label>
                <Select
                  options={availabilityOptions}
                  defaultValue={candidateData.availability}
                  onChange={(value) =>
                    handleSelectChange("availability", value)
                  }
                  placeholder="Select availability"
                />

                <Label htmlFor="last_contact">Last Contact Date</Label>
                <DatePicker
                  id="last_contact"
                  defaultDate={candidateData.last_contact || ""}
                  onChange={(date) =>
                    handleDateChange(
                      "last_contact",
                      Array.isArray(date) ? date[0] : date
                    )
                  }
                  placeholder="Select last contact date"
                />

                <Label htmlFor="eligibility_to_work_status" className="pt-2">Eligibility to Work</Label>
                <Select
                  options={eligibilityStatusOptions}
                  defaultValue={candidateData.eligibility_to_work_status}
                  onChange={(value) =>
                    handleSelectChange("eligibility_to_work_status", value)
                  }
                  placeholder="Select eligibility status"
                />
              <span
                  onClick={() => setShowAreaModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Area
                </span>
                <Label>Area</Label>
                {areaStatus === "loading" && <p>Loading areas...</p>}
                {areaStatus === "succeeded" && (
                <MultiSelectInputs
                  label="Areas"
                  name="area_list_ids"
                  options={areaOptions}
                  selectedValues={candidateData.area_list_ids}
                  onChange={handleMultiSelectChange}
                  showdelete={true}
                  entityType="area"
                />
                )}
                {areaStatus === "failed" && <p>{areaError}</p>}

                <Label>Class</Label>
                  <span
                  onClick={() => setShowClassModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Class
                </span>
                {classStatus === "loading" && <p>Loading classes...</p>}
                {classStatus === "succeeded" && (
                  <MultiSelectInputs
                    label="Classes"
                    name="class_list_ids"
                    options={classOptions}
                    selectedValues={candidateData.class_list_ids}
                    onChange={handleMultiSelectChange}
                    showdelete={true}
                    entityType="class"
                  />
                )}
                {classStatus === "failed" && <p>{classError}</p>}
              </div>
            </ComponentCard>

            <ComponentCard title="Documents">
              <div className="space-y-4">
                <Label htmlFor="candidate_image">Candidate Image</Label>
                <FileUpload
                  id="candidate_image"
                  accept="image/jpg,image/jpeg,image/png,image/webp"
                  onChange={(file) => handleFileChange("candidate_image", file)}
                />

                {/* Preview for candidate image */}
                <div className="mt-2">
                  {candidateData.candidate_image ? (
                    // Show preview of newly selected file
                    <div className="w-32 h-32 border rounded-md overflow-hidden">
                      <img
                        src={`${BACKEND_URL}/storage/${candidateData.candidate_image}`}
                        alt="Candidate preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : currentCandidate.candidate_image ? (
                    // Show existing file with link
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-32 border rounded-md overflow-hidden">
                        <img
                          src={`${BACKEND_URL}/storage/${currentCandidate.candidate_image}`}
                          alt="Current candidate"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-500">
                        Current file:
                        {currentCandidate.candidate_image.split("/").pop()}
                      </span>
                    </div>
                  ) : null}
                </div>

                <Label htmlFor="drivers_license">
                  Driver's License Image Front
                </Label>
                <FileUpload
                  id="drivers_license"
                  accept="image/jpg,image/jpeg,image/png,image/webp"
                  onChange={(file) => handleFileChange("drivers_license", file)}
                />

                {/* Preview for driver's license */}
                <div className="mt-2">
                  {candidateData.drivers_license ? (
                    // Show preview of newly selected file
                    <div className="w-32 h-32 border rounded-md overflow-hidden">
                      <img
                        src={`${BACKEND_URL}/storage/${candidateData.drivers_license}`}
                        alt="Driver's license preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : currentCandidate.drivers_license ? (
                    // Show existing file with link
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-32 border rounded-md overflow-hidden">
                        <img
                          src={`${BACKEND_URL}/storage/${currentCandidate.drivers_license}`}
                          alt="Current driver's license"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-500">
                        Current file:
                        {currentCandidate.drivers_license.split("/").pop()}
                      </span>
                    </div>
                  ) : null}
                </div>
                <Label htmlFor="drivers_license_back">
                  Driver's License Image Back
                </Label>
                <FileUpload
                  id="drivers_license_back"
                  accept="image/jpg,image/jpeg,image/png,image/webp"
                  onChange={(file) =>
                    handleFileChange("drivers_license_back", file)
                  }
                />
                {/* Preview for driver's license */}
                <div className="mt-2">
                  {candidateData.drivers_license_back ? (
                    // Show preview of newly selected file
                    <div className="w-32 h-32 border rounded-md overflow-hidden">
                      <img
                        src={`${BACKEND_URL}/storage/${candidateData.drivers_license}`}
                        alt="Driver's license preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : currentCandidate.drivers_license_back ? (
                    // Show existing file with link
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-32 border rounded-md overflow-hidden">
                        <img
                          src={`${BACKEND_URL}/storage/${currentCandidate.drivers_license_back}`}
                          alt="Current driver's license"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-500">
                        Current file:
                        {currentCandidate.drivers_license_back.split("/").pop()}
                      </span>
                    </div>
                  ) : null}
                </div>
                <Label htmlFor="attached_documents">Upload Document</Label>
                <FileUpload
                  id="attached_documents"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
                  onChange={(file) =>
                    handleFileChange("attached_documents", file)
                  }
                  multiple
                  hideFileList={true}
                />
                {attachedDocument.length > 0 && (
  <div className="mt-3 space-y-2">
    <p className="text-sm font-medium">Newly selected files:</p>
    {attachedDocument.map((file, idx) => (
      <div key={idx} className="flex items-center justify-between group">
        <span className="text-sm text-gray-600">
          {file.name} ({file.size} bytes)
        </span>
        <button
          type="button"
          onClick={() => handleRemoveNewDocument(idx)}
          className="text-red-500 hover:text-red-700 text-sm opacity-0 group-hover:opacity-100 transition-opacity"
          title="Remove"
        >
          Remove
        </button>
      </div>
    ))}
  </div>
)}
                {/* Preview */}
                <div className="mt-2">
                  {currentCandidate.documents &&
                    currentCandidate.documents.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">
                          Existing documents:
                        </p>
                        {currentCandidate.documents.map((document) => {
                          // Skip if this document is marked for deletion
                          if (deletedDocumentIds.includes(document.id)) {
                            return null;
                          }

                          return (
                            <div
                              key={document.id}
                              className="flex items-center justify-between group"
                            >
                              <div className="flex items-center">
                                {document.file_type.match(
                                  /image\/(jpe?g|png|gif|bmp)/i
                                ) ||
                                  document.original_name.match(
                                    /\.(jpe?g|png|gif|bmp)$/i
                                  ) ? (
                                  <img
                                    src={`${BACKEND_URL}/storage/${document.file_path}`}
                                    alt="Document thumbnail"
                                    className="w-8 h-8 object-cover mr-2"
                                    onError={(e) => {
                                      (
                                        e.target as HTMLImageElement
                                      ).style.display = "none";
                                    }}
                                  />
                                ) : (
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                                    />
                                  </svg>
                                )}
                                <span className="text-sm text-gray-600">
                                  {document.original_name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <a
                                  href={`${BACKEND_URL}/storage/${document.file_path}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-500 hover:text-blue-700 text-sm"
                                  title="View"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                                    />
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                    />
                                  </svg>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDocument(document.id)}
                                  className="text-red-500 hover:text-red-700 text-sm"
                                  title="Delete"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                </div>

                <Label htmlFor="eligibility_to_work_evidence" className="pt-2">Eligibility to Work Evidence</Label>
                <FileUpload
                  id="eligibility_to_work_evidence"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.eml"
                  onChange={(file) =>
                    handleFileChange("eligibility_to_work_evidence", file)
                  }
                  multiple
                  hideFileList={true}
                  hideFileName={true}
                />

                {/* Display newly selected files */}
                {eligibilityToWorkEvidence.length > 0 && (
                  <div className="mt-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      {eligibilityToWorkEvidence.length} new {eligibilityToWorkEvidence.length === 1 ? 'file' : 'files'} selected
                    </p>
                    <div className="space-y-2">
                      {eligibilityToWorkEvidence.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="w-6 h-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                            />
                          </svg>
                          <span className="text-sm flex-1">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const newFiles = eligibilityToWorkEvidence.filter((_, i) => i !== index);
                              setEligibilityToWorkEvidence(newFiles);
                            }}
                            className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Display existing eligibility files from database */}
                {currentCandidate.eligibility_to_work_evidence &&
                  (() => {
                    try {
                      const evidenceData = typeof currentCandidate.eligibility_to_work_evidence === 'string'
                        ? JSON.parse(currentCandidate.eligibility_to_work_evidence)
                        : currentCandidate.eligibility_to_work_evidence;
                      return Array.isArray(evidenceData) && evidenceData.length > 0;
                    } catch {
                      return false;
                    }
                  })() && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        Existing eligibility documents:
                      </p>
                      <div className="space-y-2">
                        {(() => {
                          try {
                            const evidenceData = typeof currentCandidate.eligibility_to_work_evidence === 'string'
                              ? JSON.parse(currentCandidate.eligibility_to_work_evidence)
                              : currentCandidate.eligibility_to_work_evidence;
                            return Array.isArray(evidenceData) ? evidenceData : [];
                          } catch {
                            return [];
                          }
                        })()
                          .map((doc: any, originalIndex: number) => {
                            // Skip if this index is marked for deletion
                            if (deletedEligibilityIndexes.includes(originalIndex)) {
                              return null;
                            }

                            return (
                              <div
                                key={originalIndex}
                                className="flex items-center justify-between group"
                              >
                                <div className="flex items-center">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="size-6 mr-2"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                                    />
                                  </svg>
                                  <span className="text-sm text-gray-600">
                                    {doc.original_name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <a
                                    href={`${BACKEND_URL}/storage/${doc.path}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 hover:text-blue-700 text-sm"
                                    title="View"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      strokeWidth={1.5}
                                      stroke="currentColor"
                                      className="size-6"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                                      />
                                    </svg>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteEligibilityDocument(originalIndex)}
                                    className="text-red-500 hover:text-red-700 text-sm"
                                    title="Delete"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      strokeWidth={1.5}
                                      stroke="currentColor"
                                      className="size-6"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                      />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  )}
              </div>
            </ComponentCard>
          </div>

          <div className="space-y-6">
            <ComponentCard title="Employment Details">
              <div className="space-y-4">
                <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
                <Input
                  name="hourly_rate"
                  id="hourly_rate"
                  type="text"
                  value={candidateData.hourly_rate || ""}
                  onChange={handleNumberInputChange}
                />

                <Label htmlFor="current_placement">Current Placement</Label>
                <Input
                  name="current_placement"
                  id="current_placement"
                  value={candidateData.current_placement || ""}
                  onChange={handleInputChange}
                />

                {currentCandidate.jobs && currentCandidate.jobs.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {currentCandidate.jobs &&
                      currentCandidate.jobs.length > 0 && (
                        <div className="mt-4">
                          <Label>Associated Clients</Label>
                          <select className="w-full p-2 border rounded-md mt-1">
                            {/* Get unique clients first */}
                            {Array.from(
                              new Set(
                                currentCandidate.jobs
                                  .flatMap((job) => job.clients || [])
                                  .map((client) => client.company_name)
                              )
                            ).map((companyName, index) => (
                              <option key={index} value={companyName}>
                                {companyName}
                              </option>
                            ))}
                          </select>

                          {/* Optional: Display as list below the dropdown */}
                        </div>
                      )}
                  </div>
                )}
                {/* <Label htmlFor="item_type">Item Type</Label>
                                                <Input name="item_type" id="item_type" value={candidateData.item_type
                                                    || '' } onChange={handleInputChange} />

                                                <Label htmlFor="path">Path</Label>
                                                <Input name="path" id="path" value={candidateData.path || '' }
                                                    onChange={handleInputChange} /> */}

                <Label htmlFor="include_in_roster">Candidate Status</Label>
                <Select
                  options={includeInRosterOptions}
                  defaultValue={candidateData.include_in_roster}
                  onChange={(value) =>
                    handleSelectChange("include_in_roster", value)
                  }
                  placeholder="Candidate Status"
                />

                <div className="flex flex-wrap gap-6 pt-2">
                  <Checkbox
                    label="Independent Contractor"
                    checked={candidateData.independent_contractor || false}
                    onChange={(checked) =>
                      setCandidateData((prev: any) => ({
                        ...prev,
                        independent_contractor: checked,
                      }))
                    }
                  />
                  <Checkbox
                    label="Opted Out Kiwisaver"
                    checked={candidateData.opted_out_kiwisaver || false}
                    onChange={(checked) =>
                      setCandidateData((prev: any) => ({
                        ...prev,
                        opted_out_kiwisaver: checked,
                      }))
                    }
                  />
                  <Checkbox
                    label="MOJ"
                    checked={candidateData.moj || false}
                    onChange={(checked) =>
                      setCandidateData((prev: any) => ({
                        ...prev,
                        moj: checked,
                      }))
                    }
                  />
                  <Checkbox
                    label="Drug Screening"
                    checked={candidateData.drug_screening || false}
                    onChange={(checked) =>
                      setCandidateData((prev: any) => ({
                        ...prev,
                        drug_screening: checked,
                      }))
                    }
                  />
                </div>
              </div>
            </ComponentCard>
            <ComponentCard title="Classification">
              <div className="space-y-4">
                <Label>Roles</Label>
                  <span
                  onClick={() => setShowRoleModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Role
                </span>
                {roleStatus === "loading" && <p>Loading roles...</p>}
                
                {roleStatus === "succeeded" && (
                  <MultiSelectInputs
                    label="Roles"
                    name="role_list_ids"
                    options={roleOptions}
                    selectedValues={candidateData.role_list_ids}
                    onChange={handleMultiSelectChange}
                    showdelete={true}
                    entityType="role"
                  />
                )}
                {roleStatus === "failed" && <p>{errorStatus}</p>}

                <Label>Industries</Label>
                  <span
                  onClick={() => setShowIndustryModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Industry
                </span>
                {industryStatus === "loading" && <p>Loading industries...</p>}
                <MultiSelectInputs
                  label="Industry"
                  name="industry_list_ids"
                  options={industryOptions}
                  selectedValues={candidateData.industry_list_ids}
                  onChange={handleMultiSelectChange}
                  showdelete={true}
                  entityType="industry"
                />
                {industryStatus === "failed" && <p>{industryError}</p>}
              </div>
            </ComponentCard>

            <ComponentCard title="Notes">
              <textarea
                name="notes"
                value={candidateData.notes || ""}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
              />
            </ComponentCard>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate("/candidates")}
                className="px-4 py-3 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-3 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600"
                disabled={updateStatus === "loading"}
              >
                {updateStatus === "loading" ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" /> Updating...
                  </>
                ) : (
                  "Update Candidate"
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditCandidate;
