import { useEffect, useState, useMemo } from "react";
import api from "../../api/apiService";
import {
  createForm,
  fetchForms,
  clearFormState,
} from "../../redux/features/form/slice";

import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import Badge from "../../components/ui/badge/Badge";

const FORM_SECTIONS = {
  drive_applicants: "Drive Applicants",
  driving_experience: "Driving Experience",
  employment_history: "Employment History",
  independent_contractor: "Independent Contractor",
  driver_check: "Drivers Check",
  tax_code_declaration: "Tax Code Declaration",
  pre_employment_check: "Pre-employment Check",
  acceptance_and_signatory: "Acceptance and Signatory",
  license_qualification_invoicing: "License, Qualifications and Invoicing",
} as const;
type SectionKey = keyof typeof FORM_SECTIONS;

export default function CreateForm() {
  const dispatch = useAppDispatch();

  const { forms, status, error } = useAppSelector((f) => f.form);
  const sortedForms = useMemo(() => {
    const list = (forms as any[]) ?? [];
    return [...list].sort((a, b) => {
      const ta = Date.parse(a?.created_at ?? "");
      const tb = Date.parse(b?.created_at ?? "");
      if (!isNaN(tb) && !isNaN(ta)) return tb - ta; // newest first
      if (!isNaN(tb)) return 1;
      if (!isNaN(ta)) return -1;
      // fallback: higher id first if dates are bad/missing
      return (Number(b?.id) || 0) - (Number(a?.id) || 0);
    });
  }, [forms]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sections, setSections] = useState<Record<SectionKey, boolean>>(
    Object.keys(FORM_SECTIONS).reduce((acc, key) => {
      acc[key as SectionKey] = false;
      return acc;
    }, {} as Record<SectionKey, boolean>)
  );

  useEffect(() => {
    dispatch(fetchForms());
    return () => {
      dispatch(clearFormState());
    };
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a form title");
      return;
    }

    const selectedSections = (Object.keys(sections) as SectionKey[]).filter(
      (key) => sections[key]
    );

    try {
      await dispatch(
        createForm({
          title,
          description,
          sections: selectedSections,
        })
      ).unwrap();

      // Reset form on success
      setTitle("");
      setDescription("");
      setSections(
        Object.keys(FORM_SECTIONS).reduce((acc, key) => {
          acc[key as SectionKey] = false;
          return acc;
        }, {} as Record<SectionKey, boolean>)
      );
    } catch (err) {
      console.error("Failed to save form:", err);
    }
  };

  const handleSectionChange = (key: SectionKey) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
    console.log(sections);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this form?")) return;
    try {
      setDeletingId(id);

      // Primary path for this slice
      await api.delete(`/form/${id}`);
    } catch (err: any) {
      // If your backend actually uses /profile-form for this resource, fallback:
      const code = err?.response?.status;
      if (code === 404 || code === 405) {
        try {
          await api.delete(`/profile-form/${id}`);
        } catch (e) {
          console.error(e);
          alert("Could not delete form.");
        }
      } else {
        console.error(err);
        alert("Could not delete form.");
      }
    } finally {
      await dispatch(fetchForms());
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-xl font-semibold text-center mb-6">
        Drive Recruitment Form Generator
      </h1>

      {/* Create Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-md border border-gray-200 bg-white p-4 md:p-6"
      >
        {/* Title */}
        <div className="mb-4">
          <label
            htmlFor="formTitle"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Form Title:
          </label>
          <input
            id="formTitle"
            className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter form title"
            required
          />
        </div>

        {/* Description */}
        <div className="mb-6">
          <label
            htmlFor="formDescription"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Form Description:
          </label>
          <textarea
            id="formDescription"
            rows={4}
            className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter form description"
          />
        </div>

        {/* Sections */}
        <div className="mb-4">
          <p className="text-sm font-semibold text-gray-700 mb-2">
            Form Sections
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-8">
            {Object.entries(FORM_SECTIONS).map(([key, label]) => (
              <label
                key={key}
                className="inline-flex items-center gap-2 text-sm text-gray-700"
              >
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={sections[key as SectionKey]}
                  onChange={() => handleSectionChange(key as SectionKey)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="mt-4">
            <button
              type="submit"
              disabled={status === "loading"}
              className="rounded bg-brand-500 px-4 py-2 text-white hover:bg-brand-500 disabled:opacity-60"
            >
              {status === "loading" ? "Saving…" : "Save Form"}
            </button>
          </div>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Saved Forms Table */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-center mb-4">Saved Forms</h2>

        <div className="overflow-x-auto rounded border border-gray-200 bg-white">
          <table className="min-w-[900px] w-full text-left">
            <thead>
              <tr className="bg-brand-500 text-white text-xs uppercase">
                <th className="px-4 py-3 w-16">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Created At</th>
                <th className="px-4 py-3 w-[400px]">Sections</th>
                <th className="px-4 py-3">Link</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedForms.map((form) => (
                <tr
                  key={form.id}
                  className="border-t border-gray-200 hover:bg-gray-50"
                >
                  <td className="px-4 py-3">{form.id}</td>
                  <td className="px-4 py-3">{form.title}</td>
                  <td className="px-4 py-3">{form.description}</td>
                  <td className="px-4 py-3">
                    {new Date(form.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(form.sections) && form.sections.length > 0
                        ? (form.sections as string[]).map((id) => (
                            <Badge key={id} size="sm">
                              {(FORM_SECTIONS as Record<string, string>)[
                                id as string
                              ] ?? id}
                            </Badge>
                          ))
                        : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        const link = `${window.location.origin}/form-submission?token=${form.unique_link}`;
                        navigator.clipboard
                          .writeText(link)
                          .then(() => {
                            setCopiedId(form.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          })
                          .catch((err) => {
                            console.error("Failed to copy link:", err);
                            // Fallback for browsers that don't support clipboard API
                            const textArea = document.createElement("textarea");
                            textArea.value = link;
                            document.body.appendChild(textArea);
                            textArea.select();
                            try {
                              document.execCommand("copy");
                              setCopiedId(form.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            } catch (err) {
                              console.error("Fallback copy failed:", err);
                            }
                            document.body.removeChild(textArea);
                          });
                      }}
                      className="text-gray-500 hover:text-brand-500 flex items-center gap-1 text-sm"
                      title="Copy submission link"
                    >
                      {copiedId === form.id ? (
                        <>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="size-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                            />
                          </svg>
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="1.5"
                            stroke="currentColor"
                            className="size-6"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
                            />
                          </svg>

                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </td>

                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(Number(form.id))}
                      disabled={deletingId === form.id}
                      className="text-red-500 hover:text-red-700 disabled:opacity-60"
                      title="Delete form"
                      aria-label="Delete form"
                    >
                      {deletingId === form.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {forms.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-gray-500"
                  >
                    No forms created yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
