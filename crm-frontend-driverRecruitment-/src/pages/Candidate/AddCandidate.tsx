// src/pages/candidates/AddCandidates.tsx

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { useEffect, useState, ChangeEvent, FormEvent, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useNavigate } from "react-router";
import ComponentCard from "../../components/common/ComponentCard";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import DatePicker from "../../components/form/date-picker";
import MultiSelectInputs from "../../components/form/form-elements/MultiSelectInputs";
import { Modal } from "../../components/ui/modal";
import { AlertCircle } from "react-feather";
import ErrorContainer from "../../components/ui/errorBox/errorContainer";
import LoadingSpinner from "../../components/ui/loader/spinner";

import {
  postCandidate,
  postCandidateBulkImport,
  resetStatus,
} from "../../redux/features/candidate/slice";
import {
  fetchCandidateRoles,
  postCandidateRole,
} from "../../redux/features/candidate/role/slice";
import {
  fetchCandidateClasses,
  postCandidateClass,
} from "../../redux/features/candidate/class/slice";
import {
  fetchCandidateAreas,
  postCandidateArea,
} from "../../redux/features/candidate/area/slice";
import {
  fetchCandidateIndustries,
  postCandidateIndustry,
} from "../../redux/features/candidate/industry/slice";
import FileUpload, {
  FileUploadRef,
} from "../../components/form/input/FileUpload";
import Checkbox from "../../components/form/input/Checkbox";
import { ChevronLeftIcon } from "../../icons";

const AddCandidates = () => {
  const [candidateData, setCandidateData] = useState({
    name: "",
    include_in_roster: "",
    availability: "",
    phone: "",
    email: "",
    last_contact: "",
    followup_date: "",
    followup_notes: "",
    area: "",
    industry: "",
    class: "",
    hourly_rate: "",
    independent_contractor: false,
    opted_out_kiwisaver: false,
    moj: false,
    drug_screening: false,
    notes: "",
    current_placement: "",
    item_type: "",
    path: "",
    industry_list_ids: [] as string[],
    role_list_ids: [] as string[],
    class_list_ids: [] as string[],
    area_list_ids: [] as string[],
    eligibility_to_work_status: "",
  });

  const [candidateImage, setCandidateImage] = useState<File | null>(null);
  const [driversLicense, setDriversLicense] = useState<File | null>(null);
  const [driversLicenseBack, setDriversLicenseBack] = useState<File | null>(
    null
  );
  const [attachedDocument, setAttachedDocument] = useState<File[]>([]);
  const [eligibilityToWorkEvidence, setEligibilityToWorkEvidence] = useState<File[]>([]);

  // Refs for FileUpload components
  const candidateImageRef = useRef<FileUploadRef>(null);
  const driversLicenseRef = useRef<FileUploadRef>(null);
  const driversLicenseBackRef = useRef<FileUploadRef>(null);
  const attachedDocumentsRef = useRef<FileUploadRef>(null);
  const eligibilityToWorkEvidenceRef = useRef<FileUploadRef>(null);

  const [showClassModal, setShowClassModal] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showIndustryModal, setShowIndustryModal] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newAreaName, setNewAreaName] = useState("");
  const [newRoleName, setNewRoleName] = useState("");
  const [newIndustryName, setNewIndustryName] = useState("");
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    postStatus,
    postError,
    bulkImportStatus,
    bulkImportError,
    bulkImportResult,
    validationErrors,
  } = useAppSelector((s) => s.candidate);
  const {
    classes,
    postError: postClassError,
    postStatus: postClassStatus,
  } = useAppSelector((s) => s.candidateClass);
  const {
    areas,
    postError: postAreaError,
    postStatus: postAreaStatus,
  } = useAppSelector((s) => s.candidateArea);
  const {
    roles,
    postError: postRoleError,
    postStatus: postRoleStatus,
  } = useAppSelector((s) => s.candidateRole);
  const {
    industry,
    postError: postIndustryError,
    postStatus: postIndustryStatus,
  } = useAppSelector((s) => s.candidateIndustry);

  useEffect(() => {
    dispatch(resetStatus());
    dispatch(fetchCandidateClasses());
    dispatch(fetchCandidateAreas());
    dispatch(fetchCandidateRoles());
    dispatch(fetchCandidateIndustries());
  }, [dispatch]);

  useEffect(() => {
    if (postStatus === "succeeded") {
      setCandidateImage(null);
      setDriversLicense(null);
      setDriversLicenseBack(null);
      setAttachedDocument([]);
      setEligibilityToWorkEvidence([]);
      navigate("/candidates");
      dispatch(resetStatus());
    }
  }, [postStatus, navigate, dispatch]);

  const classOptions = classes.map((r) => ({
    value: r.id.toString(),
    label: r.name,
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
  const areaOptions = areas.map((a) => ({
    value: a.id.toString(),
    label: a.name,
  }));
  const roleOptions = roles.map((r) => ({
    value: r.id.toString(),
    label: r.name,
  }));
  const industryOptions = industry.map((i) => ({
    value: i.id.toString(),
    label: i.name,
  }));

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setCandidateData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setCandidateData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNumberInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Only allow numbers and decimal point
    if (/^\d*\.?\d*$/.test(value) || value === "") {
      setCandidateData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelectChange = (
    name: string,
    nextSelected: (number | string)[]
  ) => {
    setCandidateData((prev) => ({
      ...prev,
      [name]: nextSelected,
    }));
  };

  const handleDateChange = (name: string, date: Date[]) => {
    const formatted =
      date.length > 0 ? date[0].toISOString().split("T")[0] : "";
    setCandidateData((prev) => ({ ...prev, [name]: formatted }));
  };

  const handleFileChange = (name: string, files: FileList | null) => {
    if (!files) return;

    switch (name) {
      case "candidate_image":
        setCandidateImage(files[0]);
        break;
      case "drivers_license":
        setDriversLicense(files[0]);
        break;
      case "drivers_license_back":
        setDriversLicenseBack(files[0]);
        break; // Add this break statement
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData();

    // Append all candidate data
    Object.entries(candidateData).forEach(([key, value]) => {
      if (typeof value === "boolean") {
        formData.append(key, value ? "1" : "0");
      } else if (Array.isArray(value)) {
        value.forEach((item) => formData.append(`${key}[]`, item.toString()));
      } else if (value !== null && value !== undefined) {
        formData.append(key, value.toString());
      }
    });

    // Append files
    if (candidateImage) formData.append("candidate_image", candidateImage);
    if (driversLicense) formData.append("drivers_license", driversLicense);
    if (driversLicenseBack)
      formData.append("drivers_license_back", driversLicenseBack);

    // Append all attached documents
    attachedDocument.forEach((file) => {
      formData.append("attached_documents[]", file);
    });

    // Append all eligibility to work evidence files
    eligibilityToWorkEvidence.forEach((file) => {
      formData.append("eligibility_to_work_evidence[]", file);
    });
    //   console.log('FormData contents:');
    // for (let [key, value] of formData.entries()) {
    //   console.log(key, value);
    // }

    dispatch(postCandidate(formData));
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

  const handleClassCreate = () => {
    dispatch(postCandidateClass({ name: newClassName }))
      .unwrap()
      .then(() => {
        dispatch(fetchCandidateClasses());
        setNewClassName("");
        setShowClassModal(false);
      });
  };

  const handleAreaCreate = () => {
    dispatch(postCandidateArea({ name: newAreaName }))
      .unwrap()
      .then(() => {
        dispatch(fetchCandidateAreas());
        setNewAreaName("");
        setShowAreaModal(false);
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

  const handleBulkImport = (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    dispatch(postCandidateBulkImport(formData));
  };

  useEffect(() => {
    if (bulkImportStatus === "succeeded") {
      // Optionally close the modal after a delay
      const timer = setTimeout(() => {
        setShowBulkImportModal(false);
        setSelectedFile(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [bulkImportStatus]);
  const eligibilityStatusOptions = [
    { value: "Permanent Resident", label: "Permanent Resident" },
    { value: "Work Visa", label: "Work Visa" },
    { value: "Citizen", label: "Citizen" },
  ];
  const candidateErrorsContent = validationErrors ? (
    <div>
      <div>{postError}</div>
      <ul className="mt-2 list-disc pl-5">
        {Object.entries(validationErrors).flatMap(([field, msgs]) =>
          msgs.map((m, i) => <li key={`${field}-${i}`}>{m}</li>)
        )}
      </ul>
    </div>
  ) : postError;
  return (
    <div>
      <PageMeta title="Add Candidate" description="Add a new candidate" />
      <PageBreadcrumb pageTitle="Add Candidate" />
      {/* <ErrorContainer error={postError} /> */}
      <ErrorContainer error={candidateErrorsContent} />


      {/* Modals */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <ChevronLeftIcon className="w-5 h-5 mr-1" />
        Back to List
      </button>
      {showBulkImportModal && (
        <Modal
          isOpen
          onClose={() => setShowBulkImportModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">
              Bulk Import Candidates
            </h2>

            {bulkImportError && (
              <div className="p-4 mb-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {bulkImportError}
              </div>
            )}

            {bulkImportStatus === "succeeded" && bulkImportResult ? (
              <div className="mb-4 p-4 bg-green-50 border-l-4 border-green-500 rounded dark:bg-green-900/20">
                <p className="font-medium">Import completed successfully!</p>
                <p className="text-sm mt-1">
                  Successfully imported: {bulkImportResult.successCount}{" "}
                  candidates
                </p>
                {bulkImportResult.errorCount > 0 && (
                  <p className="text-sm">
                    Failed to import: {bulkImportResult.errorCount} candidates
                  </p>
                )}
              </div>
            ) : (
              <>
                <Label htmlFor="bulkImport">Select CSV File</Label>
                <FileUpload
                  id="bulkImport"
                  accept=".xlsx"
                  onChange={(files) => {
                    if (files && files.length > 0) {
                      setSelectedFile(files[0]); // If multiple files, take the first one or handle it as needed
                    } else {
                      setSelectedFile(null); // Clear file if no file is selected
                    }
                    setFileError(null);
                  }}
                  disabled={bulkImportStatus === "loading"}
                />
                {fileError && (
                  <p className="mt-1 text-sm text-red-500">{fileError}</p>
                )}

                <div className="flex justify-end gap-2 mt-4">
                  <button
                    className="px-4 py-2 rounded bg-gray-200"
                    onClick={() => {
                      setShowBulkImportModal(false);
                      setSelectedFile(null);
                      setFileError(null);
                    }}
                    disabled={bulkImportStatus === "loading"}
                  >
                    Cancel
                  </button>
                  <button
                    className="px-4 py-2 rounded bg-brand-500 text-white"
                    onClick={() => {
                      if (!selectedFile) {
                        setFileError("Please select a file");
                        return;
                      }
                      handleBulkImport(selectedFile);
                    }}
                    disabled={bulkImportStatus === "loading"}
                  >
                    {bulkImportStatus === "loading" ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2 inline" />
                        Importing...
                      </>
                    ) : (
                      "Import Candidates"
                    )}
                  </button>
                </div>
              </>
            )}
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
            {postClassError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {postClassError}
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
                {postClassStatus === "loading" ? "Adding..." : "Add Class"}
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
            {postAreaError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {postAreaError}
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
                {postAreaStatus === "loading" ? "Adding..." : "Add Class"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showRoleModal && (
        <Modal
          isOpen
          onClose={() => setShowRoleModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Create New Role</h2>
            {postRoleError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {postRoleError}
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
                {postRoleStatus === "loading" ? "Adding..." : "Add Role"}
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
            {postIndustryError && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded dark:bg-red-900/20">
                <AlertCircle className="w-5 h-5 text-red-500 inline mr-2" />
                {postIndustryError}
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
                {postIndustryStatus === "loading"
                  ? "Adding..."
                  : "Add Industry"}
              </button>
            </div>
          </div>
        </Modal>
      )}
      <div className="flex justify-end mb-5">
        <button
          type="button"
          className="px-2 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 capitalize flex items-center"
          onClick={() => setShowBulkImportModal(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7.5 7.5h-.75A2.25 2.25 0 0 0 4.5 9.75v7.5a2.25 2.25 0 0 0 2.25 2.25h7.5a2.25 2.25 0 0 0 2.25-2.25v-7.5a2.25 2.25 0 0 0-2.25-2.25h-.75m0-3-3-3m0 0-3 3m3-3v11.25m6-2.25h.75a2.25 2.25 0 0 1 2.25 2.25v7.5a2.25 2.25 0 0 1-2.25 2.25h-7.5a2.25 2.25 0 0 1-2.25-2.25v-.75"
            />
          </svg>
          Upload Bulk Candidate
        </button>
      </div>
      {/* Form */}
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
                {/* <Input name="availability" id="availability" value={candidateData.availability} onChange={handleInputChange} /> */}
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
                  defaultDate={candidateData.last_contact}
                  onChange={(date) => handleDateChange("last_contact", date)}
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


                <ComponentCard title="FollowUp:Notification">
                  <Label htmlFor="followup_date">Follow Up</Label>
                  <DatePicker
                    id="followup_date"
                    defaultDate={candidateData.followup_date}
                    onChange={(date) => handleDateChange("followup_date", date)}
                    placeholder="Select followUp date"
                  />
                  <Label htmlFor="followup_notes">Note</Label>
                  <textarea
                    name="followup_notes"
                    value={candidateData.followup_notes}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
                  />
                </ComponentCard>
                <Label htmlFor="area">Area</Label>
                {/* <Input name="area" id="area" value={candidateData.area} onChange={handleInputChange} /> */}
                <span
                  onClick={() => setShowAreaModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Area
                </span>
                <MultiSelectInputs
                  label="area_list_ids"
                  name="area_list_ids"
                  options={areaOptions}
                  selectedValues={candidateData.area_list_ids}
                  onChange={handleMultiSelectChange}
                  showdelete={true}
                  entityType="area"
                />
                {/* Show selected areas with delete icon */}
                <div className="mt-2 space-y-2">
                  {candidateData.area_list_ids.map((id) => {
                    const item = areaOptions.find((o) => o.value === id);
                    if (!item) return null;

                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between bg-gray-100 dark:bg-dark-700 px-3 py-2 rounded"
                      >
                        <span className="text-sm">{item.label}</span>

                        {/* <button
          type="button"
          onClick={() =>
            handleMultiSelectChange(
              "area_list_ids",
              candidateData.area_list_ids.filter((v) => v !== id)
            )
          }
          className="text-red-600 hover:text-red-800 flex items-center gap-1"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
          Remove
        </button> */}
                      </div>
                    );
                  })}
                </div>


                <Label>Class</Label>
                <span
                  onClick={() => setShowClassModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Class
                </span>
                <MultiSelectInputs
                  label="class_list_ids"
                  name="class_list_ids"
                  options={classOptions}
                  selectedValues={candidateData.class_list_ids}
                  onChange={handleMultiSelectChange}
                  entityType="class"
                  showdelete={true}
                />
              </div>
            </ComponentCard>

            <ComponentCard title="Documents">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="candidate_image">Candidate Image</Label>
                  <FileUpload
                    ref={candidateImageRef}
                    id="candidate_image"
                    accept="image/jpg,image/jpeg,image/png,image/webp"
                    onChange={(files) =>
                      handleFileChange("candidate_image", files)
                    }
                  />
                  {candidateImage && (
                    <div className="mt-2 flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded">
                      <img
                        src={URL.createObjectURL(candidateImage)}
                        alt="Candidate preview"
                        className="w-20 h-20 object-cover rounded"
                      />
                      <span className="text-sm flex-1">
                        {candidateImage.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCandidateImage(null);
                          candidateImageRef.current?.reset();
                        }}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="drivers_license">
                    Driver's License Image Front
                  </Label>
                  <FileUpload
                    ref={driversLicenseRef}
                    id="drivers_license"
                    accept="image/jpg,image/jpeg,image/png,image/webp"
                    onChange={(files) =>
                      handleFileChange("drivers_license", files)
                    }
                  />
                  {driversLicense && (
                    <div className="mt-2 flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded">
                      <img
                        src={URL.createObjectURL(driversLicense)}
                        alt="License front preview"
                        className="w-20 h-20 object-cover rounded"
                      />
                      <span className="text-sm flex-1">
                        {driversLicense.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDriversLicense(null);
                          driversLicenseRef.current?.reset();
                        }}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="drivers_license_back">
                    Driver's License Image Back
                  </Label>
                  <FileUpload
                    ref={driversLicenseBackRef}
                    id="drivers_license_back"
                    accept="image/jpg,image/jpeg,image/png,image/webp"
                    onChange={(files) =>
                      handleFileChange("drivers_license_back", files)
                    }
                  />
                  {driversLicenseBack && (
                    <div className="mt-2 flex items-center gap-2 p-2 bg-gray-50 dark:bg-dark-700 rounded">
                      <img
                        src={URL.createObjectURL(driversLicenseBack)}
                        alt="License back preview"
                        className="w-20 h-20 object-cover rounded"
                      />
                      <span className="text-sm flex-1">
                        {driversLicenseBack.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDriversLicenseBack(null);
                          driversLicenseBackRef.current?.reset();
                        }}
                        className="px-2 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="attached_documents">Upload Document</Label>
                  <FileUpload
                    ref={attachedDocumentsRef}
                    id="attached_documents"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.eml"
                    onChange={(files) =>
                      handleFileChange("attached_documents", files)
                    }
                    multiple
                    hideFileList={true}
                    hideFileName={true}
                  />
                  {attachedDocument.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {attachedDocument.length} {attachedDocument.length === 1 ? 'file' : 'files'} selected
                      </p>
                      <div className="space-y-2">
                        {attachedDocument.map((file, index) => (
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
                                const newDocuments = attachedDocument.filter((_, i) => i !== index);
                                setAttachedDocument(newDocuments);
                                // Only reset the input if all documents are removed
                                if (newDocuments.length === 0) {
                                  attachedDocumentsRef.current?.reset();
                                }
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

                  <Label htmlFor="eligibility_to_work_evidence" className="pt-2">Eligibility to Work Evidence</Label>
                  <FileUpload
                    ref={eligibilityToWorkEvidenceRef}
                    id="eligibility_to_work_evidence"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.eml"
                    onChange={(files) =>
                      handleFileChange("eligibility_to_work_evidence", files)
                    }
                    multiple
                    hideFileList={true}
                    hideFileName={true}
                  />
                  {eligibilityToWorkEvidence.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-gray-700 mb-2">
                        {eligibilityToWorkEvidence.length} {eligibilityToWorkEvidence.length === 1 ? 'file' : 'files'} selected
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
                                const newDocuments = eligibilityToWorkEvidence.filter((_, i) => i !== index);
                                setEligibilityToWorkEvidence(newDocuments);
                                // Only reset the input if all documents are removed
                                if (newDocuments.length === 0) {
                                  eligibilityToWorkEvidenceRef.current?.reset();
                                }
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

                </div>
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
                  value={candidateData.hourly_rate}
                  onChange={handleNumberInputChange}
                  required
                />

                <Label htmlFor="current_placement">Current Placement</Label>
                <Input
                  name="current_placement"
                  id="current_placement"
                  value={candidateData.current_placement}
                  onChange={handleInputChange}
                />

                {/* <Label htmlFor="item_type">Item Type</Label>
                <Input name="item_type" id="item_type" value={candidateData.item_type} onChange={handleInputChange} /> */}

                {/* <Label htmlFor="path">Path</Label>
                <Input name="path" id="path" value={candidateData.path} onChange={handleInputChange} /> */}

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
                    checked={candidateData.independent_contractor}
                    onChange={(checked) =>
                      setCandidateData((prev) => ({
                        ...prev,
                        independent_contractor: checked,
                      }))
                    }
                  />
                  <Checkbox
                    label="Opted Out Kiwisaver"
                    checked={candidateData.opted_out_kiwisaver}
                    onChange={(checked) =>
                      setCandidateData((prev) => ({
                        ...prev,
                        opted_out_kiwisaver: checked,
                      }))
                    }
                  />
                  <Checkbox
                    label="MOJ"
                    checked={candidateData.moj}
                    onChange={(checked) =>
                      setCandidateData((prev) => ({ ...prev, moj: checked }))
                    }
                  />
                  <Checkbox
                    label="Drug Screening"
                    checked={candidateData.drug_screening}
                    onChange={(checked) =>
                      setCandidateData((prev) => ({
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
                <MultiSelectInputs
                  label="role_list_ids"
                  name="role_list_ids"
                  options={roleOptions}
                  selectedValues={candidateData.role_list_ids}
                  onChange={handleMultiSelectChange}
                  entityType="role"
                  showdelete={true}
                />

                <Label>Industries</Label>
                <span
                  onClick={() => setShowIndustryModal(true)}
                  className="cursor-pointer text-sm text-brand-500"
                >
                  + Add Industry
                </span>
                <MultiSelectInputs
                  label="industry_list_ids"
                  name="industry_list_ids"
                  options={industryOptions}
                  selectedValues={candidateData.industry_list_ids}
                  onChange={handleMultiSelectChange}
                  entityType="industry"
                  showdelete={true}
                />
              </div>
            </ComponentCard>

            <ComponentCard title="Notes">
              <textarea
                name="notes"
                value={candidateData.notes}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border rounded-md dark:bg-dark-900 dark:border-gray-700"
              />
            </ComponentCard>
            <ErrorContainer error={postError} />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-3 text-sm font-medium flex gap-2 text-white bg-brand-500 rounded-lg hover:bg-brand-600"
                disabled={postStatus === "loading"}
              >
                {postStatus === "loading" ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" /> Submitting...
                  </>
                ) : (
                  "Add Candidate"
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddCandidates;
