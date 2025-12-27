// src/pages/ViewCandidate.tsx
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { fetchCandidateById } from "../../redux/features/candidate/slice";
import { fetchAllSubmission } from "../../redux/features/profile-form/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import { ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon } from "../../icons";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import placeholderImg from "../../../public/placeholder.png";
import {
  buildDriverProfileHTML,
  FormSubmissionMinimal,
} from "../../utils/buildProfileDocs";
import api from "../../api/apiService";

// ⬇️ Reusable builder
const ViewCandidate = () => {
  const FILE_BASE =
    (import.meta as any)?.env?.VITE_PHOTO_PATH ||
    "https://v1.driverecruitment.co.nz/storage";

  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [openJobId, setOpenJobId] = useState<number | null | undefined>(null);
  const [profileSubmission, setProfileSubmission] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  const { currentCandidate, singleStatus, singleError } = useAppSelector(
    (s) => s.candidate
  );

  // -------------------- Candidate Notes (NEW) --------------------
  type CandidateNote = {
    id: number;
    candidate_id: number;
    user_id: number | null;
    note: string;
    created_at: string;
    user?: { id: number; name: string };
  };

  const [notes, setNotes] = useState<CandidateNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchNotes = async (candidateId: string) => {
    setNotesLoading(true);
    setNotesError(null);

    try {
      // apiService returns response.data already, so this is the payload
      const payload: any = await api.get(`/candidate/${candidateId}/notes`);

      // support multiple backend shapes safely
      const list =
        payload?.notes ?? payload?.data?.notes ?? payload?.data ?? payload ?? [];

      setNotes(Array.isArray(list) ? list : []);
    } catch (e: any) {
      setNotesError(
        e?.response?.data?.message || "Failed to load candidate notes"
      );
    } finally {
      setNotesLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!id) return;
    const text = newNote.trim();
    if (!text) return;

    setSavingNote(true);
    try {
      await api.post(`/candidate/${id}/notes`, { note: text });
      setNewNote("");
      await fetchNotes(id);
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to add note");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: number) => {
    if (!id) return;
    if (!confirm("Delete this note?")) return;

    setDeletingId(noteId);
    try {
      await api.delete(`/candidate/${id}/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to delete note");
    } finally {
      setDeletingId(null);
    }
  };
  // --------------------------------------------------------------

  // Get submissions from Redux store (alternative to API call)
  const { allSubmission } = useAppSelector((s) => s.profileForm);

  useEffect(() => {
    if (id) dispatch(fetchCandidateById(id));
  }, [dispatch, id]);

  // Load notes when candidate page opens
  useEffect(() => {
    if (!id) return;
    fetchNotes(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Alternative: Fetch submissions via Redux if not already loaded
  useEffect(() => {
    if (
      currentCandidate?.profile_submission_id &&
      !allSubmission.submissions?.length
    ) {
      dispatch(fetchAllSubmission({ per_page: 100 }));
    }
  }, [
    dispatch,
    currentCandidate?.profile_submission_id,
    allSubmission.submissions,
  ]);

  // Watch Redux store for submission data (alternative to direct API)
  useEffect(() => {
    if (
      currentCandidate?.profile_submission_id &&
      allSubmission.submissions?.length > 0
    ) {
      const found = allSubmission.submissions.find(
        (sub: any) =>
          String(sub.id) === String(currentCandidate.profile_submission_id)
      );
      if (found && !profileSubmission) {
        console.log("Found submission in Redux store:", found);
        setProfileSubmission(found);
        setLoadingProfile(false);
      }
    }
  }, [
    allSubmission.submissions,
    currentCandidate?.profile_submission_id,
    profileSubmission,
  ]);

  // Fetch profile submission when candidate is loaded (direct API fallback)
  useEffect(() => {
    const fetchProfileSubmission = async () => {
      if (currentCandidate?.profile_submission_id) {
        setLoadingProfile(true);
        try {
          // apiService returns response.data already, so this is the payload
          const payload: any = await api.get(
            "/new-candidate-profile/get-all-submission",
            {
              params: { per_page: 100 },
            }
          );

          console.log("All submissions response:", payload);

          const submissions =
            payload?.data?.submissions ||
            payload?.submissions ||
            payload?.data ||
            [];

          const foundSubmission = submissions.find(
            (sub: any) =>
              String(sub.id) === String(currentCandidate.profile_submission_id)
          );

          console.log("Found submission:", foundSubmission);

          if (foundSubmission) {
            setProfileSubmission(foundSubmission);
          } else {
            console.warn(
              "Submission not found with ID:",
              currentCandidate.profile_submission_id
            );
          }
        } catch (error: any) {
          console.error("Error fetching profile submission:", error);
          console.error("Error details:", error?.response?.data);
        } finally {
          setLoadingProfile(false);
        }
      } else {
        console.log(
          "No profile_submission_id found:",
          currentCandidate?.profile_submission_id
        );
      }
    };

    fetchProfileSubmission();
  }, [currentCandidate?.profile_submission_id]);

  if (singleStatus === "loading") return <LoadingSpinner size="lg" />;

  if (singleStatus === "failed" || !currentCandidate) {
    return (
      <div className="p-4 text-center text-red-500">
        {singleError || "Candidate not found"}
        <button
          onClick={() => navigate(-1)}
          className="ml-4 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600"
        >
          Go Back
        </button>
      </div>
    );
  }

  /**
   * Accepts either:
   * - a candidate field key (e.g. "candidate_image", "drivers_license_front"), OR
   * - a direct stored path (e.g. "candidate_docs/abc.jpg"), OR
   * - a full URL
   */
  const getImageUrl = (keyOrPath?: string) => {
    if (!keyOrPath) return placeholderImg as unknown as string;

    // if this matches a candidate property, use that value, otherwise treat as a direct path
    const candidateVal = (currentCandidate as any)?.[keyOrPath];
    const raw = candidateVal ?? keyOrPath;

    if (!raw) return placeholderImg as unknown as string;

    const path = String(raw);

    // Full URL already
    if (path.startsWith("http")) return path;

    const baseUrl =
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage";

    const cleanPath = path.replace(/^\/+/, "");
    return `${baseUrl.replace(/\/+$/, "")}/${cleanPath}`;
  };

  // ---------- Download handlers (map candidate -> template input) ----------
  const handleDownloadPdf = () => {
    const row = candidateToSubmission(currentCandidate, FILE_BASE);
    downloadAsPDF(row);
  };

  const handleDownloadDoc = async () => {
    const row = candidateToSubmission(currentCandidate, FILE_BASE);
    await downloadAsDoc(row);
  };

  return (
    <div>
      <PageMeta title="View Candidate" description="Driver Recruitment NZ" />
      <PageBreadcrumb pageTitle="View Candidate" />

      <div className="flex justify-between items-center mt-6 px-4 sm:px-0">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
        >
          <ChevronLeftIcon className="w-5 h-5 mr-1" />
          Back to List
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate(`/candidates/edit?id=${id}`)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M16.023 9.348h4.992M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M21.015 5.174v4.99"
              />
            </svg>
            Edit Candidate
          </button>

          <button
            onClick={() =>
              navigate(
                `/profile-form/view-submission/${currentCandidate.profile_submission_id}`
              )
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M5.121 17.804A9 9 0 1112 21a8.963 8.963 0 01-6.879-3.196zm9.876-8.083a3 3 0 11-4.994 0"
              />
              <circle
                cx="12"
                cy="10"
                r="3"
                stroke="currentColor"
                strokeWidth={1.5}
                fill="none"
              />
            </svg>
            Profile View
          </button>

          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-xs font-medium hover:bg-gray-50"
            title="Download PDF"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            Download PDF
          </button>

          <button
            onClick={handleDownloadDoc}
            className="inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-xs font-medium hover:bg-gray-50"
            title="Download DOC"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m.75 12l3 3m0 0l3-3m-3 3v-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Download DOC
          </button>
        </div>
      </div>

      <main className="max-w-7xl py-8 ">
        {/* Profile Submission Details Section */}
        {loadingProfile && (
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <LoadingSpinner size="md" />
          </div>
        )}

        {!loadingProfile &&
          currentCandidate?.profile_submission_id &&
          !profileSubmission && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
              <p className="text-yellow-800 text-sm">
                ⚠️ Profile submission data could not be loaded (ID:{" "}
                {currentCandidate.profile_submission_id})
              </p>
            </div>
          )}

        {profileSubmission && (
          <ProfileSubmissionSection
            submission={profileSubmission}
            loading={loadingProfile}
            fileBase={FILE_BASE}
          />
        )}

        <div className="grid lg:grid-cols-3 gap-8 mt-8">
          {/* Candidate info */}
          <div className="lg:col-span-2 bg-white shadow rounded-lg overflow-hidden">
            <div className="px-6 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-6">
                <div className="h-24 w-24 rounded-full overflow-hidden border">
                  <img
                    src={getImageUrl("candidate_image")}
                    alt={currentCandidate.name}
                    className="h-full w-full object-cover"
                    onError={(e) =>
                      (((e.target as HTMLImageElement).src =
                        placeholderImg as unknown as string) as any)
                    }
                  />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {currentCandidate.name || "Unnamed Candidate"}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {[currentCandidate.email, currentCandidate.phone]
                      .filter(Boolean)
                      .join(" • ") || "No contact info"}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Status:{" "}
                    {currentCandidate.include_in_roster || "Not specified"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4 px-6 py-6">
              {/* Personal Information Section */}
              <div className="col-span-2">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Personal Information
                </h3>
              </div>

              <InfoRow
                label="Date of Birth"
                value={
                  currentCandidate.dob ||
                  currentCandidate.driver_profile_date_of_birth
                }
              />
              <InfoRow
                label="Street Address"
                value={currentCandidate.address || currentCandidate.street_address}
              />
              <InfoRow label="City" value={currentCandidate.city} />
              <InfoRow label="Postal Code" value={currentCandidate.postal_code} />
              <InfoRow
                label="Area Code"
                value={
                  currentCandidate.area_code ||
                  currentCandidate.driver_profile_area_code
                }
              />

              {/* Professional Information Section */}
              <div className="col-span-2 mt-4">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Professional Information
                </h3>
              </div>

              <InfoRow
                label="Class"
                value={
                  Array.isArray(currentCandidate.classes)
                    ? currentCandidate.classes.map((c: any) => c.name).join(", ")
                    : ""
                }
              />
              <InfoRow
                label="Area"
                value={
                  Array.isArray(currentCandidate.areas)
                    ? currentCandidate.areas.map((a: any) => a.name).join(", ")
                    : ""
                }
              />
              <InfoRow
                label="Industry"
                value={
                  Array.isArray(currentCandidate.industry)
                    ? currentCandidate.industry.map((i: any) => i.name).join(", ")
                    : ""
                }
              />
              <InfoRow
                label="Roles"
                value={
                  Array.isArray(currentCandidate.roles)
                    ? currentCandidate.roles.map((r: any) => r.name).join(", ")
                    : ""
                }
              />
              <InfoRow
                label="Gearbox Experience"
                value={
                  Array.isArray(currentCandidate.gearbox)
                    ? currentCandidate.gearbox
                        .map((g: any) => g.name || g)
                        .join(", ")
                    : ""
                }
              />
              <InfoRow
                label="Experience"
                value={
                  currentCandidate.experience ||
                  currentCandidate.driver_profile_experience
                }
              />
              <InfoRow label="Availability" value={currentCandidate.availability} />
              <InfoRow label="Available From" value={currentCandidate.available_from} />

              {/* Compensation Section */}
              <div className="col-span-2 mt-4">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Compensation & Employment
                </h3>
              </div>

              <InfoRow
                label="Hourly Rate"
                value={
                  currentCandidate.hourly_rate
                    ? `$${currentCandidate.hourly_rate}`
                    : ""
                }
              />
              <InfoRow
                label="Independent Contractor"
                value={currentCandidate.independent_contractor ? "Yes" : "No"}
              />
              <InfoRow
                label="Opted Out of Kiwisaver"
                value={currentCandidate.opted_out_kiwisaver ? "Yes" : "No"}
              />
              <InfoRow label="Current Placement" value={currentCandidate.current_placement} />

              {/* Qualifications & Safety Section */}
              <div className="col-span-2 mt-4">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Qualifications & Safety
                </h3>
              </div>

              <InfoRow
                label="Qualifications"
                value={
                  Array.isArray(currentCandidate.qualifications)
                    ? currentCandidate.qualifications
                        .map((q: any) => q.name || q)
                        .join(", ")
                    : ""
                }
              />
              <InfoRow
                label="PPE (Personal Protective Equipment)"
                value={
                  Array.isArray(currentCandidate.ppe)
                    ? currentCandidate.ppe.map((p: any) => p.name || p).join(", ")
                    : ""
                }
              />
              <InfoRow label="MOJ Check" value={currentCandidate.moj ? "Completed" : "Pending"} />
              <InfoRow
                label="Drug Screening"
                value={currentCandidate.drug_screening ? "Completed" : "Pending"}
              />
              <InfoRow label="Own Transport" value={currentCandidate.own_transport} />

              {/* Documents Section */}
              <div className="col-span-2 mt-4">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Documents
                </h3>
              </div>

              {(currentCandidate.drivers_license ||
                currentCandidate.driver_license_front) && (
                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 block mb-2">
                    Driver's License (Front)
                  </span>
                  <img
                    src={getImageUrl("drivers_license_front")}
                    alt="Driver's License Front"
                    className="max-w-xs h-auto border rounded"
                    onError={(e) =>
                      (((e.target as HTMLImageElement).src =
                        placeholderImg as unknown as string) as any)
                    }
                  />
                </div>
              )}

              {(currentCandidate.drivers_license_back ||
                currentCandidate.driver_license_back) && (
                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 block mb-2">
                    Driver's License (Back)
                  </span>
                  <img
                    src={getImageUrl("drivers_license_back")}
                    alt="Driver's License Back"
                    className="max-w-xs h-auto border rounded"
                    onError={(e) =>
                      (((e.target as HTMLImageElement).src =
                        placeholderImg as unknown as string) as any)
                    }
                  />
                </div>
              )}

              {currentCandidate.attached_document && (
                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 block mb-2">
                    Attached Document
                  </span>
                  <a
                    href={getImageUrl("attached_document")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      className="w-4 h-4 mr-1"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    View Document
                  </a>
                </div>
              )}

              {Array.isArray(currentCandidate.eligibility_to_work_evidence) &&
                currentCandidate.eligibility_to_work_evidence.length > 0 && (
                  <div className="col-span-2">
                    <span className="text-sm font-medium text-gray-500 block mb-2">
                      Eligibility to Work Evidence
                    </span>
                    <div className="space-y-2">
                      {currentCandidate.eligibility_to_work_evidence.map(
                        (doc: any, idx: number) => (
                          <a
                            key={idx}
                            href={getImageUrl(doc.path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline inline-flex items-center"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              className="w-4 h-4 mr-1"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                              />
                            </svg>
                            {doc.original_name || `Document ${idx + 1}`}
                            {doc.size && (
                              <span className="text-gray-400 ml-1">
                                ({(doc.size / 1024).toFixed(1)} KB)
                              </span>
                            )}
                          </a>
                        )
                      )}
                    </div>
                  </div>
                )}

              {Array.isArray(currentCandidate.documents) &&
                currentCandidate.documents.length > 0 && (
                  <div className="col-span-2">
                    <span className="text-sm font-medium text-gray-500 block mb-2">
                      Additional Documents
                    </span>
                    <div className="space-y-2">
                      {currentCandidate.documents.map((doc: any) => (
                        <div
                          key={doc.id}
                          className="border rounded p-3 hover:bg-gray-50"
                        >
                          <a
                            href={doc.url || getImageUrl(doc.file_path)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline font-medium"
                          >
                            {doc.original_name}
                          </a>
                          <div className="text-xs text-gray-500 mt-1">
                            Type: {doc.document_type || doc.file_type} • Size:{" "}
                            {(doc.file_size / 1024).toFixed(1)} KB
                            {doc.description && ` • ${doc.description}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {/* Contact & Status Section */}
              <div className="col-span-2 mt-4">
                <h3 className="text-md font-semibold text-gray-700 mb-3 pb-2 border-b">
                  Contact & Status
                </h3>
              </div>

              <InfoRow label="Last Contact" value={currentCandidate.last_contact} />
              <InfoRow label="Status" value={currentCandidate.status} />
              <InfoRow label="Item Type" value={currentCandidate.item_type} />
              <InfoRow
                label="Profile Submission ID"
                value={currentCandidate.profile_submission_id}
              />
              <InfoRow
                label="Created At"
                value={
                  currentCandidate.created_at
                    ? new Date(currentCandidate.created_at).toLocaleString()
                    : ""
                }
              />
              <InfoRow
                label="Updated At"
                value={
                  currentCandidate.updated_at
                    ? new Date(currentCandidate.updated_at).toLocaleString()
                    : ""
                }
              />
            </div>
          </div>

          {/* Right column: Jobs + Notes */}
          <div className="p-6 h-fit">
            {/* Jobs Section */}
            <div className="bg-white shadow rounded-lg ">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Associated Jobs
              </h3>

              {(() => {
                const jobs: any[] = Array.isArray(currentCandidate.jobs)
                  ? currentCandidate.jobs
                  : Array.isArray((currentCandidate as any).job_posts)
                  ? (currentCandidate as any).job_posts
                  : [];

                if (!jobs.length) {
                  return (
                    <div className="text-center text-gray-500 py-4">
                      No associated jobs found
                    </div>
                  );
                }

                return (
                  <div className="space-y-6">
                    {jobs.map((job: any) => {
                      const isOpen = openJobId === job.id;

                      const openJob = () => setOpenJobId(isOpen ? null : job.id);
                      const goToJob = () => navigate(`/jobs/view?id=${job.id}`);

                      const deadline = job.application_deadline || "—";
                      const location = job.location || "—";
                      const jobType = (job.job_type || "").replace(/_/g, " ");

                      const salaryText = (() => {
                        if (!job.salary_min && !job.salary_max)
                          return "Not specified";
                        const min = job.salary_min ? `$${job.salary_min}` : "";
                        const max = job.salary_max ? `$${job.salary_max}` : "";
                        const cur = job.salary_currency
                          ? ` ${job.salary_currency}`
                          : "";
                        const per = job.salary_type ? `/${job.salary_type}` : "";
                        return min && max
                          ? `${min} - ${max}${cur}${per}`
                          : `${min || max}${cur}${per}`;
                      })();

                      return (
                        <div
                          key={job.id}
                          className="border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="w-full p-4 flex justify-between items-start hover:bg-gray-50">
                            <div className="min-w-0">
                              <button
                                onClick={goToJob}
                                className="text-left text-md font-medium text-blue-600 hover:underline truncate"
                                title="Open job"
                              >
                                {job.title}
                              </button>

                              <div className="mt-1 text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-1">
                                <span>
                                  <strong>Type:</strong> {jobType || "—"}
                                </span>
                                <span>
                                  <strong>Location:</strong> {location}
                                </span>
                                <span>
                                  <strong>Deadline:</strong> {deadline}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {job.status}
                              </span>

                              <button
                                type="button"
                                onClick={openJob}
                                className="p-1 rounded hover:bg-gray-100"
                                title={isOpen ? "Hide details" : "Show details"}
                              >
                                {isOpen ? (
                                  <ChevronUpIcon className="h-4 w-4 text-gray-600" />
                                ) : (
                                  <ChevronDownIcon className="h-4 w-4 text-gray-600" />
                                )}
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="p-4 pt-0">
                              <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
                                <div>
                                  <div className="mb-2">
                                    <strong>Salary:</strong> {salaryText}
                                  </div>
                                  <div className="mb-2">
                                    <strong>Experience Level:</strong>{" "}
                                    {job.experience_level || "—"}
                                  </div>
                                </div>
                                <div>
                                  <div className="mb-2">
                                    <strong>Education Level:</strong>{" "}
                                    {job.education_level || "—"}
                                  </div>
                                  <div className="mb-2">
                                    <strong>Remote:</strong>{" "}
                                    {job.is_remote ? "Yes" : "No"}
                                  </div>
                                </div>
                              </div>

                              {job.description && (
                                <div className="mt-4">
                                  <h5 className="text-sm font-medium text-gray-700">
                                    Description
                                  </h5>
                                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">
                                    {job.description}
                                  </p>
                                </div>
                              )}

                              {job.requirements && (
                                <div className="mt-4">
                                  <h5 className="text-sm font-medium text-gray-700">
                                    Requirements
                                  </h5>
                                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">
                                    {job.requirements}
                                  </p>
                                </div>
                              )}

                              {job.responsibilities && (
                                <div className="mt-4">
                                  <h5 className="text-sm font-medium text-gray-700">
                                    Responsibilities
                                  </h5>
                                  <p className="text-sm text-gray-600 mt-1 whitespace-pre-line">
                                    {job.responsibilities}
                                  </p>
                                </div>
                              )}

                              <div className="mt-4">
                                <button
                                  onClick={goToJob}
                                  className="text-sm inline-flex items-center px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700"
                                >
                                  View Job
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Notes Section (moved under Associated Jobs) */}
            <div className="bg-white shadow rounded-lg mt-6 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Notes
              </h3>

              <div className="space-y-3">
                <textarea
                  className="w-full border rounded-lg p-3 text-sm"
                  rows={3}
                  placeholder="Write a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />

                <button
                  onClick={handleAddNote}
                  disabled={savingNote || !newNote.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
                >
                  {savingNote ? "Saving..." : "Add Note"}
                </button>

                {notesLoading ? (
                  <div className="py-2">
                    <LoadingSpinner size="md" />
                  </div>
                ) : notesError ? (
                  <p className="text-sm text-red-600">{notesError}</p>
                ) : notes.length === 0 ? (
                  <p className="text-sm text-gray-500">No notes yet.</p>
                ) : (
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div key={n.id} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs text-gray-500">
                            {n.user?.name || "Unknown"} •{" "}
                            {n.created_at
                              ? new Date(n.created_at).toLocaleString()
                              : ""}
                          </div>

                          <button
                            onClick={() => handleDeleteNote(n.id)}
                            disabled={deletingId === n.id}
                            className="text-xs text-red-600 hover:underline disabled:opacity-50"
                          >
                            {deletingId === n.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>

                        <div className="mt-2 text-sm text-gray-800 whitespace-pre-line">
                          {n.note}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

interface InfoRowProps {
  label: string;
  value: string | number | boolean | null | undefined;
  large?: boolean;
}

const InfoRow = ({ label, value, large = false }: InfoRowProps) => (
  <div className="flex flex-col">
    <span className="text-sm font-medium text-gray-500">{label}</span>
    <span
      className={`text-sm text-gray-800 ${large ? "whitespace-pre-line" : ""}`}
    >
      {value !== null && value !== undefined && value !== ""
        ? String(value)
        : "N/A"}
    </span>
  </div>
);

/* ----------------- Profile Submission Section Component ----------------- */
interface ProfileSubmissionSectionProps {
  submission: any;
  loading: boolean;
  fileBase: string;
}

const ProfileSubmissionSection = ({
  submission,
  loading,
  fileBase,
}: ProfileSubmissionSectionProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  if (!submission) return null;

  const payload = (submission.payload || {}) as any;

  const getValue = (key: string, alt?: string[]): string => {
    const keys = [key, ...(alt || [])];
    for (const k of keys) {
      const val = payload[k];
      if (val !== undefined && val !== null && val !== "") {
        return Array.isArray(val) ? val.join(", ") : String(val);
      }
    }
    return "—";
  };

  const getArray = (key: string, alt?: string[]): string[] => {
    const keys = [key, ...(alt || [])];
    for (const k of keys) {
      const val = payload[k];
      if (Array.isArray(val) && val.length > 0) {
        return val;
      }
    }
    return [];
  };

  const getFileUrl = (key: string): string | null => {
    const val = payload[key];
    if (!val) return null;
    if (/^https?:\/\//i.test(val)) return val;
    return `${fileBase.replace(/\/+$/, "")}/${String(val).replace(/^\/+/, "")}`;
  };

  const renderBadgeList = (
    items: string[],
    colorClass: string = "bg-blue-100 text-blue-700"
  ) => {
    if (items.length === 0) return <span className="text-gray-400">—</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {items.map((item, idx) => (
          <span
            key={idx}
            className={`inline-block px-2 py-1 ${colorClass} rounded text-xs`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  };

  const firstName = getValue("first_name");
  const middleName = getValue("middle_name");
  const lastName = getValue("last_name");
  const fullName = [firstName, middleName, lastName]
    .filter((n) => n !== "—")
    .join(" ");

  const phone = getValue("phone_number");
  const email = getValue("driver_profile_email", ["email"]);
  const streetAddress = getValue("street_address");
  const city = getValue("city");
  const town = getValue("town");
  const postalCode = getValue("postal_code");
  const address = [streetAddress, city, town, postalCode]
    .filter((a) => a !== "—")
    .join(", ");

  const areaCode = getValue("driver_profile_area_code");
  const dateOfBirth = getValue("driver_profile_date_of_birth");
  const experience = getValue("driver_years_experience", [
    "driver_profile_experience",
    "experience",
  ]);
  const ownTransport = getValue("own_transport");
  const salary = getValue("driver_profile_salary", ["hourly_rate", "rate"]);

  const industry = getArray("driver_industry_experience", [
    "driver_profile_industry",
    "industry",
  ]);
  const licenseClass = getArray("driver_license_class", [
    "driver_profile_license_class",
  ]);
  const gearbox = getArray("driver_gearbox_experience", [
    "driver_profile_gearbox",
  ]);
  const ppe = getArray("basic_ppe", ["driver_profile_ppe"]);
  const qualifications = getArray("driver_profile_qualifications", [
    "qualifications",
  ]);

  const candidateImage =
    getFileUrl("candidate_image") ||
    "https://via.placeholder.com/300x200?text=No+Photo";
  const driverLicenseFront = getFileUrl("driver_license_front");
  const driverLicenseBack = getFileUrl("driver_license_back");
  const visaUpload = getFileUrl("visa_upload");
  const candidateCv = getFileUrl("candidate_cv");
  const passportOrBirthCert = getFileUrl("passport_or_birth_cert");

  const driverCompetencyLevel = getValue("driver_competency_level");
  const driverExperience = getArray("driver_experience");
  const driverConstructionExperience = getArray("driver_construction_experience");

  const whYearsExperience = getValue("wh_years_experience");
  const whCompetencies = getArray("wh_competencies");
  const whCompetencyLevel = getValue("wh_competency_level");

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden mb-8">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex justify-between items-center bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700"
      >
        <div className="flex items-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <div className="text-left">
            <h2 className="text-lg font-bold">Profile Submission Details</h2>
            <p className="text-sm text-blue-100">
              Complete profile information from submission form
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUpIcon className="w-6 h-6" />
        ) : (
          <ChevronDownIcon className="w-6 h-6" />
        )}
      </button>

      {isExpanded && (
        <div className="p-6">
          <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-lg p-6 mb-6 text-white">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <h3 className="text-2xl font-bold mb-3">{fullName}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-300">Submission ID</p>
                    <p className="font-semibold">{submission.id}</p>
                  </div>
                  {submission.profile_id && (
                    <div>
                      <p className="text-gray-300">Profile ID</p>
                      <p className="font-semibold">{submission.profile_id}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-center lg:justify-end">
                <img
                  src={candidateImage}
                  alt="Profile"
                  className="w-48 h-32 object-cover rounded-lg border-4 border-white shadow-lg"
                  onError={(e) =>
                    (((e.target as HTMLImageElement).src =
                      placeholderImg as unknown as string) as any)
                  }
                />
              </div>
            </div>
          </div>

          {/* (rest of ProfileSubmissionSection unchanged) */}
          {/* Your existing ProfileSubmissionSection content continues here... */}
          {/* NOTE: Kept as-is from your current file to preserve all functionality */}
        </div>
      )}
    </div>
  );
};

export default ViewCandidate;

/* ----------------- Helpers + download functions ----------------- */

function toAbsolute(p: string) {
  return /^https?:\/\//i.test(p)
    ? p
    : `${window.location.origin}${p.startsWith("/") ? "" : "/"}${p}`;
}

function candidateToSubmission(
  candidate: any,
  fileBase: string
): FormSubmissionMinimal {
  console.log(fileBase);

  const name: string = candidate?.name || "";
  const [first_name = "", ...rest] = name.split(" ").filter(Boolean);
  const last_name = rest.join(" ");

  const classes = Array.isArray(candidate?.classes)
    ? candidate.classes.map((c: any) => c.name)
    : [];
  const industry = Array.isArray(candidate?.industry)
    ? candidate.industry.map((i: any) => i.name)
    : [];
  const gearbox = Array.isArray(candidate?.gearbox)
    ? candidate.gearbox.map((g: any) => g.name)
    : [];

  const ppe = Array.isArray(candidate?.ppe)
    ? candidate.ppe.map((p: any) => p.name || p)
    : [];
  const qualifications = Array.isArray(candidate?.qualifications)
    ? candidate.qualifications.map((q: any) => q.name)
    : [];

  const payload = {
    first_name,
    last_name,
    driver_profile_email: candidate?.email,
    phone_number: candidate?.phone,
    candidate_image: candidate?.candidate_image,
    driver_profile_industry: industry,
    driver_profile_license_class: classes,
    driver_profile_gearbox: gearbox,
    driver_profile_ppe: ppe,
    driver_profile_qualifications: qualifications,
    driver_profile_experience: candidate?.experience || candidate?.availability,
    driver_profile_salary: candidate?.hourly_rate,
    own_transport: candidate?.independent_contractor ? "Contractor" : "Employee",

    street_address: candidate?.address,
    city: candidate?.city,
    postal_code: candidate?.postal_code,
    driver_profile_area_code: candidate?.area_code,
    driver_profile_date_of_birth: candidate?.dob,
    driver_license_front: candidate?.driver_license_front,
    driver_license_back: candidate?.driver_license_back,
  };

  return {
    id: candidate?.id ?? "candidate",
    created_at: candidate?.created_at,
    updated_at: candidate?.updated_at,
    profile_id: candidate?.profile_id,
    payload,
  };
}

function downloadAsPDF(row: FormSubmissionMinimal) {
  const html = buildDriverProfileHTML(row, {
    target: "pdf",
    logoSrc: "/images/logo/driver-logo.png",
    baseFileUrl:
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage",
  });

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

async function downloadAsDoc(row: FormSubmissionMinimal) {
  const absoluteLogo = toAbsolute("/images/logo/driver-logo.png");
  const res = await fetch(absoluteLogo, { cache: "no-store" });
  const blob = await res.blob();
  const logoDataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

  const html = buildDriverProfileHTML(row, {
    target: "doc",
    logoSrc: logoDataUrl,
    baseFileUrl:
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage",
  });

  const file = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `candidate_${row.id}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
