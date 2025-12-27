// src/pages/AllSubmission.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import type { FormSubmission as FormSubmissionType } from "../../types/FormType";
import {
  fetchAllSubmission,
  resetSubmissions,
} from "../../redux/features/profile-form/slice";
import LoadingSpinner from "../../components/ui/loader/spinner";
import { buildSubmissionProfileHTML } from "../../utils/buildProfileDocs";
import FieldSelectionModal from "../../components/ui/FieldSelectionModal";
import api from "../../api/apiService";

/** Narrow/defensive type mirroring your upstream FormSubmission */
type FormSubmission = FormSubmissionType & {
  id: number | string;
  form_id?: number | string;
  created_at?: string;
  updated_at?: string;
  payload?: Record<string, any>;
  profile_id?: number | string;
};

/* ----------------------------- Local helpers ----------------------------- */

/** Ensure a path is absolute to the running app origin */
const toAbsolute = (p: string) =>
  /^https?:\/\//i.test(p)
    ? p
    : `${window.location.origin}${p.startsWith("/") ? "" : "/"}${p}`;

/* ------------------------------ Downloaders ------------------------------ */

function downloadAsPDF(row: FormSubmission, selectedFields?: string[]) {
  const html = buildSubmissionProfileHTML(row, {
    target: "pdf",
    // For PDF, a normal URL is fine:
    logoSrc: "/images/logo/driver-logo.png",
    baseFileUrl:
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage",
    selectedFields,
  });

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

async function downloadAsDoc(row: FormSubmission, selectedFields?: string[]) {
  // Inline the logo as base64 for Word reliability
  const absoluteLogo = toAbsolute("/images/logo/driver-logo.png");
  const res = await fetch(absoluteLogo, { cache: "no-store" });
  const blob = await res.blob();
  const logoDataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

  const html = buildSubmissionProfileHTML(row, {
    target: "doc",
    logoSrc: logoDataUrl, // base64 for DOC
    baseFileUrl:
      (import.meta as any)?.env?.VITE_PHOTO_PATH ||
      "https://v1.driverecruitment.co.nz/storage",
    selectedFields,
  });

  const file = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `submission_${row.id}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* -------------------------------- Component -------------------------------- */

export default function AllSubmission() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { allSubmission, status, error } = useAppSelector((s) => s.profileForm);

  const [pageSize, setPageSize] = useState<number>(
    allSubmission?.per_page ?? 15
  );
  const [showFieldModal, setShowFieldModal] = useState(false);
  const [currentRowForPdf, setCurrentRowForPdf] =
    useState<FormSubmission | null>(null);
  const [downloadType, setDownloadType] = useState<"pdf" | "doc">("pdf");
  // const [formData, setFormData] = useState<any>(null);
  const [formSchema, setFormSchema] = useState<any>(null);
  const [loadingSchema, setLoadingSchema] = useState(false);

  useEffect(() => {
    dispatch(resetSubmissions());
    dispatch(fetchAllSubmission({ per_page: pageSize }));
  }, [dispatch, pageSize]);

  const fetchData = async (id: number | string) => {
    setLoadingSchema(true);
    console.log("fetchData - Starting to fetch profile:", id);
    try {
      const res = await api.get("/new-candidate-profile/submission/" + id);
      console.log("fetchData - Profile response:", res.data);
      // setFormData(res.data);

      // Fetch form schema if form_id is available
      if (res.data?.id) {
        const schema = res.data?.schema;
        setFormSchema(schema);
        return schema; // Return the schema
      } else {
        console.log("fetchData - No schema found in response");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoadingSchema(false);
      console.log("fetchData - Finished");
    }
    return null;
  };
  const isLoading = status === "loading";
  const hasItems = useMemo(
    () => (allSubmission?.submissions?.length ?? 0) > 0,
    [allSubmission?.submissions]
  );
  const isInitialLoading = isLoading || !hasItems;

  const onLoadMore = () => {
    const next = allSubmission?.next_cursor;
    if (!next || isLoading) return;
    dispatch(fetchAllSubmission({ per_page: pageSize, next_cursor: next }));
  };

  const handleOpenDownloadModal = async (
    row: FormSubmission,
    type: "pdf" | "doc"
  ) => {
    console.log("handleOpenDownloadModal - Starting", { row, type });
    setCurrentRowForPdf(row);
    setDownloadType(type);

    // Fetch schema before opening modal
    if (row.profile_id !== undefined) {
      console.log(
        "handleOpenDownloadModal - Fetching data for profile_id:",
        row.profile_id
      );
      const fetchedSchema = await fetchData(row.profile_id);
      console.log("handleOpenDownloadModal - Fetched schema:", fetchedSchema);

      // Set the schema again to ensure state is updated
      if (fetchedSchema) {
        setFormSchema(fetchedSchema);
        // Wait a tiny bit for React to process the state update
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    } else {
      console.log("handleOpenDownloadModal - No profile_id found");
    }

    console.log("handleOpenDownloadModal - Opening modal with formSchema");
    setShowFieldModal(true);
  };

  const handleConfirmDownload = (selectedFields: string[]) => {
    if (currentRowForPdf) {
      if (downloadType === "pdf") {
        downloadAsPDF(currentRowForPdf, selectedFields);
      } else {
        void downloadAsDoc(currentRowForPdf, selectedFields);
      }
    }
  };

  const fmtCell = (s?: string) => (s ? new Date(s).toLocaleString() : "");

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">All Submissions</h1>

        <div className="flex items-center gap-3">
          <label htmlFor="perpage" className="text-sm text-gray-700">
            Per page
          </label>
          <select
            id="perpage"
            className="border rounded-md px-3 py-2 text-sm"
            value={pageSize}
            onChange={(e) => setPageSize(parseInt(e.target.value, 10))}
            disabled={isLoading}
          >
            {[10, 15, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {isInitialLoading ? (
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      ) : hasItems ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr className="text-gray-600">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Form ID</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Detail</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {allSubmission.submissions.map((row: FormSubmission) => {
                const rowId = String(row.id);
                const profile = (row.payload as any) || {};
                const firstName = profile.first_name || "—";
                const lastName = profile.last_name || "—";
                const email = profile.driver_profile_email || "—";

                return (
                  <tr key={rowId} className="border-t last:border-b">
                    <td className="px-4 py-3">{rowId}</td>
                    <td className="px-4 py-3">{row.form_id}</td>
                    <td className="px-4 py-3">{fmtCell(row.created_at)}</td>
                    <td className="px-4 py-3">{fmtCell(row.updated_at)}</td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-xs text-gray-700">
                        <div className="mb-1">
                          <span className="font-semibold">First Name:</span>{" "}
                          <span className="text-gray-600">{firstName}</span>
                        </div>
                        <div className="mb-1">
                          <span className="font-semibold">Last Name:</span>{" "}
                          <span className="text-gray-600">{lastName}</span>
                        </div>
                        <div className="mb-1">
                          <span className="font-semibold">Email:</span>{" "}
                          <span className="text-gray-600">{email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            navigate(`/profile-form/view-submission/${rowId}`)
                          }
                          className="rounded-md border border-brand-500 bg-brand-500 text-white px-3 py-1.5 text-xs font-medium hover:bg-brand-600"
                          title="View Details"
                        >
                          View
                        </button>
                        <button
                          onClick={() =>
                            navigate(`/profile-form/edit-submission/${rowId}`)
                          }
                          className="rounded-md border border-blue-500 bg-blue-500 text-white px-3 py-1.5 text-xs font-medium hover:bg-blue-600"
                          title="Edit Submission"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleOpenDownloadModal(row, "pdf")}
                          disabled={loadingSchema}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                          title="Download PDF"
                        >
                          {loadingSchema ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            "PDF"
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenDownloadModal(row, "doc")}
                          disabled={loadingSchema}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                          title="Download DOC"
                        >
                          {loadingSchema ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            "DOC"
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="text-xs text-gray-500">
              Showing {allSubmission.submissions.length} item
              {allSubmission.submissions.length !== 1 ? "s" : ""}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onLoadMore}
                disabled={
                  !allSubmission.has_more ||
                  !allSubmission.next_cursor ||
                  isLoading
                }
                className={`rounded-md px-4 py-2 text-sm font-medium ${
                  !allSubmission.has_more ||
                  !allSubmission.next_cursor ||
                  isLoading
                    ? "cursor-not-allowed border bg-gray-100 text-gray-400"
                    : "border bg-white hover:bg-gray-50"
                }`}
              >
                {isLoading
                  ? "Loading…"
                  : allSubmission.has_more
                  ? "Load more"
                  : "No more"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        !error && (
          <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
            No submissions found.
          </div>
        )
      )}

      <FieldSelectionModal
        isOpen={showFieldModal}
        onClose={() => setShowFieldModal(false)}
        onConfirm={handleConfirmDownload}
        title={`Select Fields for ${downloadType.toUpperCase()} Download`}
        formSchema={formSchema}
      />
    </div>
  );
}
