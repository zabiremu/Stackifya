// src/pages/Jobs/AddJob.tsx
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Select from "../../components/form/Select";
import DatePicker from "../../components/form/date-picker";
import { useLocation } from "react-router";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { useNavigate } from "react-router";
import { createPostJob, resetStatus } from "../../redux/features/job/slice";
import ErrorContainer from "../../components/ui/errorBox/errorContainer";
import LoadingSpinner from "../../components/ui/loader/spinner";
import { ChevronLeftIcon } from "../../icons";

import { JobPost } from "../../types/JobInterface";
import { Modal } from "../../components/ui/modal";
import FacebookModal from "./modal/FacebookModal";
import ClientSearchModal from "./modal/ClientSearchModal";
import CandidateSearchModal from "./modal/CandidateSearchModal";

// Trade Me API + modal
import {
  getTradeMeStatus,
  publishToTradeMe,
  TradeMePublishPayload,
  getTradeMeConnectUrl,
} from "../../api/trademe";
import TradeMeModal, { TradeMeConfig } from "./modal/TradeMeModal";

// toast UI
import { toast } from "react-hot-toast";

const AddJob = () => {
  const [jobData, setJobData] = useState<JobPost>({
    title: "",
    description: "",
    requirements: "",
    responsibilities: "",
    job_type: "",
    location: "",
    salary_min: 0,
    salary_max: 0,
    salary_currency: "",
    salary_type: "",
    experience_level: "",
    education_level: "",
    is_remote: false,
    department_id: null,
    hiring_manager_id: null,
    recruiter_id: null,
    status: "draft",
    application_deadline: "",
    posted_to_facebook: false,
    posted_to_trademe: false,
    facebook_image: null,
  });

  const [handleClientModal, setHandleClientModal] = useState(false);
  const [handleCandidateModal, setHandleCandidateModal] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [openFacebookModal, setOpenFacebookModal] = useState(false);
  const { postStatus, postError, validationErrors } = useAppSelector((s) => s.job);

  const {
    candidates,
    status: candidateStatus,
    error: candidateError,
    pagination: candidatePagination,
  } = useAppSelector((s) => s.candidate);
  const {
    clients,
    status: clientStatus,
    error: clientError,
    pagination: clientPagination,
  } = useAppSelector((s) => s.client);

  const [selectedClientIds, setSelectedClientIds] = useState<number[]>([]);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<number[]>(
    []
  );

  // Trade Me connection + config state
  const [tmStatus, setTmStatus] = useState<{ connected: boolean }>({
    connected: false,
  });
  const [openTradeMeModal, setOpenTradeMeModal] = useState(false);
  const [tmConfig, setTmConfig] = useState<TradeMeConfig | null>(null);

  const location = useLocation();
  useEffect(() => {
    const s = location.state as { prefillJob?: any } | null;
    const j = s?.prefillJob;
    if (!j) return;
    setJobData({
      title: j.title || "",
      description: j.description || "",
      requirements: j.requirements || "",
      responsibilities: j.responsibilities || "",
      job_type: j.job_type || "",
      location: j.location || "",
      salary_min: j.salary_min ?? 0,
      salary_max: j.salary_max ?? 0,
      salary_currency: j.salary_currency || "",
      salary_type: j.salary_type || "",
      experience_level: j.experience_level || "",
      education_level: j.education_level || "",
      is_remote: !!j.is_remote,
      department_id: j.department_id ?? null,
      hiring_manager_id: j.hiring_manager_id ?? null,
      recruiter_id: j.recruiter_id ?? null,
      status: "draft",
      application_deadline: "",
      posted_to_facebook: false,
      posted_to_trademe: false,
      facebook_image: null,
    });
    setSelectedClientIds((j.clients || []).map((c: any) => c.id).filter(Boolean));
    setSelectedCandidateIds((j.candidates || []).map((c: any) => c.id).filter(Boolean));
  }, []);

  useEffect(() => {
    dispatch(resetStatus());
  }, [dispatch]);

  // load Trade Me connection status on mount
  useEffect(() => {
    (async () => {
      try {
        const s = await getTradeMeStatus();
        setTmStatus({ connected: s.connected });
      } catch {
        // ignore
      }
    })();
  }, []);

  // success redirect (existing behavior)
  useEffect(() => {
    if (postStatus === "succeeded") {
      navigate("/jobs");
      dispatch(resetStatus());
    }
  }, [postStatus, navigate, dispatch]);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, type, value, checked } = e.target as HTMLInputElement;
    setJobData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setJobData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (name: string, date: Date[]) => {
    const formatted = date[0]?.toISOString().split("T")[0] || "";
    setJobData((prev) => ({ ...prev, [name]: formatted }));
  };

  // Mint a signed connect URL on demand and open it in a new tab
  const openTradeMeConnect = async () => {
    try {
      const { connect_url } = await getTradeMeConnectUrl();
      window.open(connect_url, "_blank", "noopener,noreferrer");
    } catch (e: any) {
      toast.error(String(e || "Could not create Trade Me connect link"));
    }
  };

  // create job, then optionally publish to Trade Me
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(jobData).forEach(([key, value]) => {
      if (value == null) return;
      if (key === "facebook_image" && value instanceof File) {
        formData.append(key, value);
      } else if (typeof value === "boolean") {
        formData.append(key, value ? "1" : "0");
      } else {
        formData.append(key, String(value));
      }
    });
    selectedClientIds.forEach((id) => formData.append("clients[]", String(id)));
    selectedCandidateIds.forEach((id) =>
      formData.append("candidates[]", String(id))
    );

    try {
      // @ts-ignore - depends on your thunk typing
      const created = await dispatch(createPostJob(formData)).unwrap?.();

      if (!created?.id) {
        navigate("/jobs");
        dispatch(resetStatus());
        return;
      }

      if (jobData.posted_to_trademe) {
        if (!tmStatus.connected) {
          toast.error("Connect Trade Me first (opens in new tab).");
          await openTradeMeConnect();
        } else {
          const payload: TradeMePublishPayload = {
            draft: tmConfig?.draft ?? true ? 1 : 0,
            dry_run: tmConfig?.dry_run ?? true ? 1 : 0,
            category_id: tmConfig?.category_id,
            district_id: tmConfig?.district_id,
            company_name: tmConfig?.company_name,
            pay_type: tmConfig?.pay_type,
            pay_min: (tmConfig?.pay_min as number | undefined) ?? undefined,
            pay_max: (tmConfig?.pay_max as number | undefined) ?? undefined,
            employment_type: tmConfig?.employment_type,
            employment_duration: tmConfig?.employment_duration,
            contact_name: tmConfig?.contact_name,
            contact_email: tmConfig?.contact_email,
            application_url: tmConfig?.application_url,
          };

          try {
            const res = await publishToTradeMe(created.id, payload);
            const fee = res?.returned?.FeeSummary?.TotalCost;
            toast.success(
              `Trade Me: ${payload.dry_run ? "dry run" : "posted"} OK${fee != null ? ` (TotalCost: ${fee})` : ""
              }`
            );
          } catch (err: any) {
            toast.error(`Trade Me publish failed: ${String(err)}`);
          }
        }
      }

      navigate("/jobs");
      dispatch(resetStatus());
    } catch {
      /* error already shown */
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setJobData((prev) => ({ ...prev, facebook_image: file }));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) setJobData((prev) => ({ ...prev, facebook_image: file }));
  };

  const handleSavePreviewFacebook = () => {
    setJobData((prev) => ({ ...prev, posted_to_facebook: true }));
    setOpenFacebookModal(false);
  };
  const handleRemoveToPost = () => {
    setJobData((prev) => ({
      ...prev,
      posted_to_facebook: false,
      facebook_image: null,
    }));
    setOpenFacebookModal(false);
  };

  const handleClientSelection = (clientId: number) => {
    setSelectedClientIds((prev) =>
      prev.includes(clientId)
        ? prev.filter((id) => id !== clientId)
        : [...prev, clientId]
    );
  };
  const handleCandidateSelection = (candidateId: number) => {
    setSelectedCandidateIds((prev) =>
      prev.includes(candidateId)
        ? prev.filter((id) => id !== candidateId)
        : [...prev, candidateId]
    );
  };

  return (
    <>
      {handleClientModal && (
        <Modal
          isOpen
          onClose={() => setHandleClientModal(false)}
          className="max-w-md"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <ClientSearchModal
              clients={clients}
              clientStatus={clientStatus}
              clientError={clientError}
              clientPagination={clientPagination}
              handleClientSelection={handleClientSelection}
              selectedClientIds={selectedClientIds}
            />
          </div>
        </Modal>
      )}

      {handleCandidateModal && (
        <Modal
          isOpen
          onClose={() => setHandleCandidateModal(false)}
          className="max-w-md"
          size="xl"
        >
          <div className="p-6 bg-white dark:bg-dark-800 rounded-lg shadow">
            <CandidateSearchModal
              candidates={candidates}
              candidateStatus={candidateStatus}
              candidateError={candidateError}
              candidatePagination={candidatePagination}
              handleCandidateSelection={handleCandidateSelection}
              selectedCandidateIds={selectedCandidateIds}
            />
          </div>
        </Modal>
      )}

      {/* Trade Me config modal */}
      <Modal
        className="max-w-2xl"
        isOpen={openTradeMeModal}
        onClose={() => setOpenTradeMeModal(false)}
      >
        <TradeMeModal
          initial={{
            company_name: "",
            category_id: undefined,
            district_id: undefined,
            pay_type: "Salary",
            pay_min: jobData.salary_min || undefined,
            pay_max: jobData.salary_max || undefined,
            application_url: "",
          }}
          onClose={() => setOpenTradeMeModal(false)}
          onSave={(cfg) => {
            setTmConfig(cfg);
            setOpenTradeMeModal(false);
          }}
        />
      </Modal>

      <div>
        <PageMeta title="Add Job" description="Add a new job" />
        <PageBreadcrumb pageTitle="Add Job" />
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to List
        </button>

        <ErrorContainer error={(function(){
          try{
            if (validationErrors && typeof validationErrors === 'object'){
              return (
                <div>
                  {postError && <div className="mb-2">{postError}</div>}
                  <div className="mt-2">
                    <p className="font-medium mb-1">Please fix the following errors:</p>
                    <ul className="list-disc pl-5 space-y-1">
                      {Object.entries(validationErrors).flatMap(([field,msgs])=>
                        msgs.map((message,index)=>(
                          <li key={`${field}-${index}`} className="text-sm">
                            <span className="font-medium capitalize">{field.replace('_',' ')}:</span> {message}
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              );
            }
            return postError;
          }catch(e){
            return postError || 'An error occurred';
          }
        })()} />

        <Modal
          className="max-w-md"
          isOpen={openFacebookModal}
          onClose={() => setOpenFacebookModal(false)}
        >
          <FacebookModal
            jobData={jobData}
            onClose={() => setOpenFacebookModal(false)}
            handleImageChange={handleImageChange}
            handleDrop={handleDrop}
            handleSavePreviewFacebook={handleSavePreviewFacebook}
            handleRemoveToPost={handleRemoveToPost}
          />
        </Modal>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="flex flex-col gap-6 flex-1">
              <ComponentCard title="Job Details">
                <div className="space-y-4">
                  <Label>Title</Label>
                  <Input
                    name="title"
                    value={jobData.title}
                    onChange={handleInputChange}
                    required
                  />

                  <Label>Description</Label>
                  <textarea
                    name="description"
                    value={jobData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full border rounded px-3 py-2"
                  />

                  <Label>Requirements</Label>
                  <textarea
                    name="requirements"
                    value={jobData.requirements}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full border rounded px-3 py-2"
                  />

                  <Label>Responsibilities</Label>
                  <textarea
                    name="responsibilities"
                    value={jobData.responsibilities}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full border rounded px-3 py-2"
                  />

                  <Label>Job Type</Label>
                  <Select
                    options={[
                      { value: "full_time", label: "Full Time" },
                      { value: "part_time", label: "Part Time" },
                      { value: "contract", label: "Contract" },
                      { value: "temporary", label: "Temporary" },
                      { value: "internship", label: "Internship" },
                    ]}
                    defaultValue={jobData.job_type}
                    onChange={(value) => handleSelectChange("job_type", value)}
                  />

                  <Label>Location</Label>
                  <Input
                    name="location"
                    value={jobData.location}
                    onChange={handleInputChange}
                  />
                </div>
              </ComponentCard>

              <ComponentCard title="Team & Publishing">
                <div className="space-y-4">
                  <div className="flex justify-between mb-2">
                    <span
                      className="cursor-pointer text-sm text-brand-500"
                      onClick={() => setHandleClientModal(true)}
                    >
                      + Assign Clients
                    </span>
                    <span
                      className="cursor-pointer text-sm text-brand-500"
                      onClick={() => setHandleCandidateModal(true)}
                    >
                      + Assign Candidate
                    </span>
                  </div>

                  {selectedClientIds.length > 0 && (
                    <div className="mb-2">
                      <Label>Selected Clients:</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedClientIds.map((id) => {
                          const client = clients.find((c) => c.id === id);
                          return client ? (
                            <span
                              key={id}
                              className="bg-gray-100 dark:bg-dark-700 px-2 py-1 rounded text-sm"
                            >
                              {client.company_name}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  {selectedCandidateIds.length > 0 && (
                    <div className="mb-2">
                      <Label>Selected Candidates:</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedCandidateIds.map((id) => {
                          const candidate = candidates.find((c) => c.id === id);
                          return candidate ? (
                            <span
                              key={id}
                              className="bg-gray-100 dark:bg-dark-700 px-2 py-1 rounded text-sm"
                            >
                              {candidate.email}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}

                  <Label>Status</Label>
                  <Select
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "published", label: "Published" },
                      { value: "closed", label: "Closed" },
                      { value: "archived", label: "Archived" },
                    ]}
                    defaultValue={jobData.status}
                    onChange={(value) => handleSelectChange("status", value)}
                  />

                  <Label>Application Deadline</Label>
                  <DatePicker
                    id="application_deadline"
                    defaultDate={jobData.application_deadline}
                    onChange={(date) =>
                      handleDateChange("application_deadline", date)
                    }
                  />

                  {/* Facebook toggler */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="posted_to_facebook"
                      name="posted_to_facebook"
                      checked={jobData.posted_to_facebook}
                      onChange={() => setOpenFacebookModal(true)}
                      className="mr-2"
                    />
                    <span className="text-gray-700 dark:text-gray-400">
                      Post to Facebook
                    </span>
                  </div>

                  {/* Trade Me toggler */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="posted_to_trademe"
                      name="posted_to_trademe"
                      checked={jobData.posted_to_trademe}
                      onChange={async (e) => {
                        const checked = e.target.checked;
                        setJobData((prev) => ({
                          ...prev,
                          posted_to_trademe: checked,
                        }));
                        if (checked) {
                          if (!tmStatus.connected) {
                            toast.error("Connect Trade Me first.");
                            await openTradeMeConnect();
                          } else {
                            setOpenTradeMeModal(true);
                          }
                        } else {
                          setTmConfig(null);
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-gray-700 dark:text-gray-400">
                      Post to TradeMe
                    </span>
                    {!tmStatus.connected && (
                      <button
                        type="button"
                        onClick={openTradeMeConnect}
                        className="text-brand-500 text-sm underline ml-2"
                      >
                        Connect Trade Me
                      </button>
                    )}
                  </div>

                  {jobData.facebook_image && jobData.posted_to_facebook && (
                    <div className="border rounded-lg overflow-hidden mb-6">
                      <img
                        src={URL.createObjectURL(jobData.facebook_image)}
                        alt="Post preview"
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h3 className="font-bold text-lg mb-2">
                          {jobData.title || "Job Title"}
                        </h3>
                        <p className="text-sm text-gray-700 mb-2">
                          {jobData.description ||
                            "Job description will appear here."}
                        </p>
                        {jobData.location && (
                          <p className="text-xs text-gray-500">
                            📍{jobData.location}
                          </p>
                        )}
                        {jobData.application_deadline && (
                          <p className="text-xs text-gray-500">
                            ⏰ Deadline: {jobData.application_deadline}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </ComponentCard>
            </div>

            <div className="flex flex-col gap-6 flex-1">
              <ComponentCard title="Salary Details">
                <div className="space-y-4">
                  <Label>Salary Min</Label>
                  <Input
                    name="salary_min"
                    type="number"
                    value={jobData.salary_min}
                    onChange={handleInputChange}
                  />
                  <Label>Salary Max</Label>
                  <Input
                    name="salary_max"
                    type="number"
                    value={jobData.salary_max}
                    onChange={handleInputChange}
                  />
                  <Label>Currency</Label>
                  <Input
                    name="salary_currency"
                    value={jobData.salary_currency}
                    onChange={handleInputChange}
                  />
                  <Label>Salary Type</Label>
                  <Select
                    options={[
                      { value: "hourly", label: "Hourly" },
                      { value: "weekly", label: "Weekly" },
                      { value: "monthly", label: "Monthly" },
                      { value: "yearly", label: "Yearly" },
                    ]}
                    defaultValue={jobData.salary_type}
                    onChange={(value) =>
                      handleSelectChange("salary_type", value)
                    }
                  />
                </div>
              </ComponentCard>

              <ComponentCard title="Candidate Requirements">
                <div className="space-y-4">
                  <Label>Experience Level</Label>
                  <Select
                    options={[
                      { value: "entry", label: "Entry" },
                      { value: "mid", label: "Mid" },
                      { value: "senior", label: "Senior" },
                      { value: "executive", label: "Executive" },
                    ]}
                    defaultValue={jobData.experience_level}
                    onChange={(value) =>
                      handleSelectChange("experience_level", value)
                    }
                  />

                  <Label>Education Level</Label>
                  <Select
                    options={[
                      { value: "high_school", label: "High School" },
                      { value: "associate", label: "Associate" },
                      { value: "bachelor", label: "Bachelor" },
                      { value: "master", label: "Master" },
                      { value: "phd", label: "PhD" },
                    ]}
                    defaultValue={jobData.education_level}
                    onChange={(value) =>
                      handleSelectChange("education_level", value)
                    }
                  />

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="is_remote"
                      name="is_remote"
                      checked={jobData.is_remote}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="text-gray-700 dark:text-gray-400">
                      Remote
                    </span>
                  </div>
                </div>
              </ComponentCard>
            </div>
          </div>

          <div className="flex justify-end mt-8">
            <button
              type="submit"
              className="bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 flex items-center rounded shadow"
            >
              {postStatus === "loading" ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Adding Job</span>
                </>
              ) : (
                "Add Job"
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddJob;
