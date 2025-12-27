import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/apiService";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import Badge from "../../components/ui/badge/Badge";
import {
  clearFormState,
  createForm,
  fetchForms,
} from "../../redux/features/profile-form/slice";
import { Modal } from "../../components/ui/modal";
import { FormSection } from "../../api/formSections";

/* -------------------------- Section label map --------------------------- */
// const FORM_SECTIONS = {
//   driver_profile: "Driver Profile",
//   warehouse_profile: "Warehouse Profile",
//   traffic_management: "Traffic Management",
//   roller_operator: "Roller Operator Competency",
//   dump_truck: "Dump Truck Operator Competency",
//   digger_excavator: "Digger / Excavator Operator Competency",
//   construction_competency: "Commercial / Residential Construction Competency",
//   foh_hospitality: "Front of House (Hospitality)",
//   boh_hospitality: "Back of House (Hospitality & Catering)",
//   welder_fabricator: "Welder & Fabricator Competency",
//   cnc_operator: "CNC Machine Operator Competency",
//   drain_layer: "Drain Layer Labourer",
//   concrete_labour: "Concrete Skilled Labour",
//   cleaner_competency: "Cleaner Competency",
//   // legacy aliases:
//   drive_profile: "Driver Profile",
//   builders_profile: "Commercial / Residential Construction Competency",
//   wheels_tracks_and_rollers_profile: "Driver Profile",
//   identity: "Candidate Details",
// } as const;
// type SectionKey = keyof typeof FORM_SECTIONS;

/* -------------------------------- Icons ---------------------------------- */
const IconLink = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10 13a5 5 0 0 0 7.07 0l1.17-1.17a5 5 0 0 0-7.07-7.07L10.6 6" />
    <path d="M14 11a5 5 0 0 0-7.07 0L5.76 12.2a5 5 0 1 0 7.07 7.07L13.4 18" />
  </svg>
);
const IconMail = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 4h16v16H4z" />
    <path d="m22 6-10 7L2 6" />
  </svg>
);
const IconSms = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
    <path d="M8 10h8M8 14h5" />
  </svg>
);


/* -------------------------- Section label map --------------------------- */
type SectionKey = string;

/* ------------------------------ Types ----------------------------------- */
type SavedFormCompat = {
  id: number;
  title: string;
  description: string | null;
  created_at: string;
  sections: string[];
  unique_link: string;
};

function parseList(input: string): string[] {
  return input
    .split(/[\s,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ----------------------- Little UI building blocks ---------------------- */
function GhostButton({
  children,
  onClick,
  title,
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  title?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}

function SolidButton({
  children,
  onClick,
  color = "blue",
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  color?: "blue" | "green" | "red" | "gray";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const map: Record<string, string> = {
    blue: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500/40",
    green: "bg-green-600 hover:bg-green-700 focus:ring-green-500/40",
    red: "bg-red-600 hover:bg-red-700 focus:ring-red-500/40",
    gray: "bg-gray-700 hover:bg-gray-800 focus:ring-gray-500/40",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 ${map[color]} disabled:opacity-60`}
    >
      {children}
    </button>
  );
}

/* --------------------------- Kebab menu ( … ) --------------------------- */
function useClickOutside<T extends HTMLElement>(onClose: () => void) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);
  return ref;
}

type MenuItem =
  | {
      type: "button";
      label: string;
      onClick: () => void;
      tone?: "danger" | "default";
      icon?: React.ReactNode;
    }
  | {
      type: "link";
      label: string;
      href: string;
      target?: "_blank";
      icon?: React.ReactNode;
    };

function KebabMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const boxRef = useClickOutside<HTMLDivElement>(() => setOpen(false));

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-gray-50"
        aria-label="More actions"
        title="More actions"
      >
        ⋯
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-lg border bg-white shadow-lg">
          <ul className="max-h-[60vh] overflow-auto py-1">
            {items.map((it, idx) => {
              const base =
                "flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-50";
              if (it.type === "link") {
                return (
                  <li key={idx}>
                    <a
                      className={base}
                      href={it.href}
                      target={it.target}
                      rel={it.target === "_blank" ? "noreferrer" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {it.icon} <span>{it.label}</span>
                    </a>
                  </li>
                );
              }
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      it.onClick();
                    }}
                    className={`${base} ${
                      it.tone === "danger" ? "text-red-600 hover:bg-red-50" : ""
                    }`}
                  >
                    {it.icon} <span>{it.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ------------------------ Sections clamped cell ------------------------- */
function SectionsCell({ ids, formSections }: { ids: string[]; formSections: FormSection[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!ids.length) return <span className="text-gray-400 text-sm">—</span>;

  const labels = ids.map((id) => {
    const section = formSections.find((s) => s.key === id);
    return section ? section.label : id;
  });

  return (
    <div className="max-w-[520px]">
      <div
        className={
          expanded
            ? "flex flex-wrap gap-1"
            : "flex flex-wrap gap-1 max-h-12 overflow-hidden"
        }
      >
        {labels.map((label, i) => (
          <Badge key={`${label}-${i}`} size="sm">
            {label}
          </Badge>
        ))}
      </div>
      {labels.length > 6 && (
        <button
          type="button"
          className="mt-1 text-xs text-blue-600 hover:underline"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : `Show all (${labels.length})`}
        </button>
      )}
    </div>
  );
}

/* =============================== Component ============================== */
export default function CreateForm() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { forms, status, error } = useAppSelector((f) => f.profileForm);

  // UX state
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [dense, setDense] = useState(false);
  const PAGE_SIZE_OPTIONS = [10, 20, 40];
  const [pageSize, setPageSize] = useState<number>(20);
  const [page, setPage] = useState(1);

  // Link/email/sms modals
  const [activeForm, setActiveForm] = useState<SavedFormCompat | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);

  const [emailTo, setEmailTo] = useState("");
  const [emailSubject, setEmailSubject] = useState(
    "Please complete your profile"
  );

  const [emailMsg, setEmailMsg] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  const [smsTo, setSmsTo] = useState("");
  const [smsMsg, setSmsMsg] = useState("");
  const [sendingSms, setSendingSms] = useState(false);
  const [smsError, setSmsError] = useState<string | null>(null);
  const [smsSuccess, setSmsSuccess] = useState<string | null>(null);
  const [loadingSchema, setLoadingSchema] = useState<boolean>(true);
  const [formSection, setFormSection] = useState<any>([]);
  
  // Creator form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prefillNow, setPrefillNow] = useState(true);
  const [sections, setSections] = useState<Record<string, boolean>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoadingSchema(true);
    try {
      const res = await api.get("/form-sections");
      console.log("Fetched form sections:", res.data);
      setFormSection(res.data);
      
      // Initialize sections state with fetched data
      const initialSections: Record<string, boolean> = {};
      res.data.forEach((section: any) => {
        initialSections[section.key] = false;
      });
      setSections(initialSections);
    } catch (error) {
      console.error("Error fetching data:", error);
      alert('Failed to fetch form sections');
    } finally {
      setLoadingSchema(false);
    }
  };


  useEffect(() => {
    dispatch(fetchForms());
    return () => {
      dispatch(clearFormState());
    };
  }, [dispatch]);

  /* ---------- Normalize any API shape into SavedFormCompat ---------- */
  const normalizedForms: SavedFormCompat[] = useMemo(() => {
    const list: any[] = Array.isArray(forms) ? (forms as any[]) : [];
    const toArray = (v: any): string[] => {
      if (!v) return [];
      if (Array.isArray(v)) return v.map(String);
      if (typeof v === "string") return parseList(v);
      return [];
    };
    return list
      .map((f: any) => {
        const id = Number(f?.id ?? f?.ID ?? f?.form_id ?? 0);
        const rawSections =
          f?.sections ??
          f?.data?.sections ??
          f?.data ??
          f?.schema?.sections ??
          [];
        const created =
          f?.created_at ??
          f?.createdAt ??
          f?.created_on ??
          new Date().toISOString();
        const token = f?.unique_link ?? f?.uniqueLink ?? f?.token ?? "";
        const desc =
          f?.description ??
          f?.desc ??
          (typeof f?.data?.description === "string"
            ? f.data.description
            : null) ??
          null;
        return {
          id,
          title: String(f?.title ?? f?.name ?? "Untitled"),
          description: desc,
          created_at: String(created),
          sections: toArray(rawSections),
          unique_link: String(token),
        } as SavedFormCompat;
      })
      .filter((x) => x.id > 0)
      .sort((a, b) => {
        const ta = Date.parse(a.created_at || "");
        const tb = Date.parse(b.created_at || "");
        if (!isNaN(tb) && !isNaN(ta)) return tb - ta;
        if (!isNaN(tb)) return 1;
        if (!isNaN(ta)) return -1;
        return (b.id ?? 0) - (a.id ?? 0);
      });
  }, [forms]);

  // Filter + paginate
  const filtered = useMemo(() => {
    if (!query.trim()) return normalizedForms;
    const q = query.toLowerCase();
    return normalizedForms.filter((f) => {
      // Create section labels from formSection data
      const sectionLabels = (f.sections || []).map((sectionKey) => {
        const section = formSection.find((s: any) => s.key === sectionKey);
        return section ? section.label : sectionKey;
      });
      
      const hay = [
        f.title,
        f.description || "",
        new Date(f.created_at).toLocaleDateString(),
        ...sectionLabels,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [normalizedForms, query, formSection]);

  const total = filtered.length;
  const visible = filtered.slice(0, page * pageSize);

  const handleSectionChange = (key: SectionKey) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /* ----------------------------- Create form ---------------------------- */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationErrors({}); // Clear previous errors
    
    if (!title.trim()) {
      alert("Please enter a form title");
      return;
    }
    const selectedSections = Object.keys(sections).filter(
      (key) => sections[key]
    );

    try {
      await dispatch(
        createForm({ title, description, sections: selectedSections })
      ).unwrap();

      setTitle("");
      setDescription("");
      // Reset sections
      const resetSections: Record<string, boolean> = {};
      formSection.forEach((section: any) => {
        resetSections[section.key] = false;
      });
      setSections(resetSections);

      await dispatch(fetchForms());
      setTimeout(() => {
        const firstRowIdText =
          document.querySelector("table tbody tr td:first-child")
            ?.textContent || "";
        const idNum = Number((firstRowIdText || "").trim());
        if (!Number.isNaN(idNum) && idNum > 0) {
          navigate(
            `/profile-form/builder/${idNum}${prefillNow ? "?seed=1" : ""}`
          );
        }
      }, 200);
    } catch (err: any) {
      console.error("Failed to save form:", err);
      // Check if there are field-specific validation errors
      if (err?.errors && typeof err.errors === 'object') {
        setValidationErrors(err.errors);
      }
    }
  };

  /* ----------------------------- Deletion ------------------------------- */
  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this form?")) return;
    try {
      setDeletingId(id);
      await api.get(`/new-candidate-profile/delete/${id}`);
      await dispatch(fetchForms());
    } catch {
      alert("Could not delete form.");
    } finally {
      setDeletingId(null);
    }
  };

  /* --------------------------- Link modals ------------------------------ */
  const openEmailModal = (f: SavedFormCompat) => {
    setActiveForm(f);
    const link = `${window.location.origin}/profile-submission?token=${f.unique_link}`;
    setEmailTo("");
    setEmailSubject("Please complete your profile");
    setEmailMsg(`Hi,\n\nPlease complete your profile here: ${link}\n\nThanks!`);
    setEmailOpen(true);
  };
  const openSmsModal = (f: SavedFormCompat) => {
    setActiveForm(f);
    const link = `${window.location.origin}/profile-submission?token=${f.unique_link}`;
    setSmsTo("");
    setSmsMsg(`Please complete your profile: ${link}`);
    setSmsOpen(true);
  };
  const sendEmail = async () => {
    if (!activeForm) return;
    setSendingEmail(true);
    setEmailError(null);
    setEmailSuccess(null);
    try {
      const link = `${window.location.origin}/profile-submission?token=${activeForm.unique_link}`;
      const emails = parseList(emailTo);
      await api.post(`/form/send-email-link`, {
        link,
        emails,
        subject: emailSubject,
        message: emailMsg,
      });
      setEmailSuccess("Email(s) sent successfully.");
    } catch (e: any) {
      setEmailError(e?.response?.data?.message || "Failed to send email.");
    } finally {
      setSendingEmail(false);
    }
  };
  const sendSms = async () => {
    if (!activeForm) return;
    setSendingSms(true);
    setSmsError(null);
    setSmsSuccess(null);
    try {
      const link = `${window.location.origin}/profile-submission?token=${activeForm.unique_link}`;
      const numbers = parseList(smsTo);
      await api.post(`/form/send-sms-link`, { link, numbers, message: smsMsg });
      setSmsSuccess("SMS sent successfully.");
    } catch (e: any) {
      setSmsError(e?.response?.data?.message || "Failed to send SMS.");
    } finally {
      setSendingSms(false);
    }
  };

  /* -------------------------------- UI ---------------------------------- */
  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Profile Generator</h1>
        <div className="flex items-center gap-2">
          <GhostButton
            title="Manage form sections"
            onClick={() => navigate("/new-candidate-profile/form-section-list")}
          >
            ⚙️ <span>Manage Sections</span>
          </GhostButton>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={dense}
              onChange={(e) => setDense(e.target.checked)}
            />
            Dense rows
          </label>
          <div className="hidden md:flex items-center gap-2 text-sm">
            <span className="text-gray-500">Rows / page</span>
            <select
              className="border rounded px-2 py-1"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Create form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-gray-200 bg-white p-4 md:p-6 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Form Title
              </label>
              <input
                className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                  validationErrors.title ? 'border-red-500' : ''
                }`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="July Intake – Drivers"
              />
              {validationErrors.title && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.title[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                rows={3}
                className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${
                  validationErrors.description ? 'border-red-500' : ''
                }`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Select the sections applicable for this intake."
                required
              />
              {validationErrors.description && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.description[0]}</p>
              )}
            </div>
          </div>

          <div className="md:col-span-1">
            <div className="rounded-lg border bg-gray-50 p-3">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={prefillNow}
                  onChange={(e) => setPrefillNow(e.target.checked)}
                />
                Prefill defaults on create
              </label>
              <p className="mt-1 text-xs text-gray-500">
                Adds preset fields immediately after creation.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <p className="font-semibold mb-2">Form Sections</p>
          {loadingSchema ? (
            <div className="text-sm text-gray-500">Loading sections...</div>
          ) : formSection.length === 0 ? (
            <div className="text-sm text-gray-500">No sections available</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-2 gap-x-6">
              {formSection.map((section: any) => (
                <label
                  key={section.key}
                  className="inline-flex items-center gap-2 text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={sections[section.key] || false}
                    onChange={() => handleSectionChange(section.key)}
                  />
                  {section.label}
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <SolidButton
            type="submit"
            color="blue"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Saving…" : "Save Form"}
          </SolidButton>
          {error && (
            <span className="text-sm text-red-600">{String(error)}</span>
          )}
        </div>
      </form>

      {/* Saved Forms */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Table toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4">
          <h2 className="text-lg font-semibold">Saved Forms</h2>
          <div className="flex items-center gap-3">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, description, sections…"
              className="w-full md:w-80 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <div className="text-sm text-gray-500 whitespace-nowrap">
              Showing <span className="font-medium">{visible.length}</span> of{" "}
              <span className="font-medium">{total}</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full text-left">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-100 text-[11px] uppercase text-gray-600">
                <th className="px-4 py-3 w-16">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 w-[420px]">Sections</th>
                <th className="px-4 py-3 w-[120px]">Link</th>
                <th className="px-4 py-3 w-[80px]">Actions</th>
              </tr>
            </thead>

            <tbody className={dense ? "[&>tr>*]:py-2" : ""}>
              {/* Skeleton when loading and no data yet */}
              {status === "loading" &&
                normalizedForms.length === 0 &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`sk-${i}`} className="border-t border-gray-200">
                    {Array.from({ length: 7 }).map((__, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-3 w-3/4 bg-gray-200/70 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}

              {visible.map((form) => {
                const link = `${window.location.origin}/profile-submission?token=${form.unique_link}`;
                const isDeleting = deletingId === form.id;

                return (
                  <tr
                    key={form.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">{form.id}</td>

                    <td className="px-4 py-3">
                      <div className="font-medium">{form.title}</div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="text-gray-600">
                        {form.description || "—"}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {new Date(form.created_at).toLocaleDateString()}
                    </td>

                    {/* Sections (clamped w/ toggle) */}
                    <td className="px-4 py-3 align-top">
                      <SectionsCell ids={form.sections || []} formSections={formSection} />
                    </td>

                    {/* Link: single compact copy button + tiny “Copied!” hint */}
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            navigator.clipboard
                              .writeText(link)
                              .then(() => {
                                setCopiedId(form.id);
                                setTimeout(() => setCopiedId(null), 1400);
                              })
                              .catch(() => {
                                const ta = document.createElement("textarea");
                                ta.value = link;
                                document.body.appendChild(ta);
                                ta.select();
                                document.execCommand("copy");
                                document.body.removeChild(ta);
                                setCopiedId(form.id);
                                setTimeout(() => setCopiedId(null), 1400);
                              });
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-gray-50"
                          title="Copy link"
                          aria-label="Copy link"
                        >
                          <IconLink />
                        </button>
                        {copiedId === form.id && (
                          <span className="text-xs text-green-600">Copied</span>
                        )}
                      </div>
                    </td>

                    {/* Actions: minimal kebab menu */}
                    <td className="px-4 py-3 align-top">
                      <KebabMenu
                        items={[
                          {
                            type: "button",
                            label: "Edit",
                            onClick: () =>
                              window.open(
                                `/profile-form/builder/${form.id}`,
                                "_self"
                              ),
                            icon: <span>✏️</span>,
                          },
                          {
                            type: "button",
                            label: "Inject Presets",
                            onClick: () =>
                              window.open(
                                `/profile-form/builder/${form.id}?seed=1`,
                                "_self"
                              ),
                            icon: <span>🌱</span>,
                          },
                          {
                            type: "link",
                            label: "Preview",
                            href: `/profile-submission?token=${form.unique_link}`,
                            target: "_blank",
                            icon: <span>👀</span>,
                          },
                          {
                            type: "button",
                            label: "Send Email",
                            onClick: () => openEmailModal(form),
                            icon: <IconMail />,
                          },
                          {
                            type: "button",
                            label: "Send SMS",
                            onClick: () => openSmsModal(form),
                            icon: <IconSms />,
                          },
                          {
                            type: "button",
                            label: isDeleting ? "Deleting…" : "Delete",
                            onClick: () => handleDelete(form.id),
                            tone: "danger",
                            icon: <span>🗑</span>,
                          },
                        ]}
                      />
                    </td>
                  </tr>
                );
              })}

              {status !== "loading" && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    No forms found. Try clearing the search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Load more */}
        {filtered.length > 0 && (
          <div className="p-4 flex items-center justify-between border-t">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium">{visible.length}</span> of{" "}
              <span className="font-medium">{total}</span>
            </div>
            <div className="flex items-center gap-3">
              {visible.length < total ? (
                <GhostButton
                  onClick={() => setPage((p) => p + 1)}
                  title="Load more"
                >
                  ⬇️ <span>Load more</span>
                </GhostButton>
              ) : (
                <span className="text-sm text-gray-400">End of list</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* EMAIL MODAL */}
      <Modal
        isOpen={emailOpen}
        onClose={() => setEmailOpen(false)}
        className="max-w-lg"
      >
        <div className="p-6 bg-white rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Send Link via Email</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">
                To (comma, space, or newline separated)
              </label>
              <textarea
                className="w-full border rounded px-3 py-2"
                rows={3}
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                placeholder="jane@example.com, john@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Subject</label>
              <input
                className="w-full border rounded px-3 py-2"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea
                className="w-full border rounded px-3 py-2"
                rows={5}
                value={emailMsg}
                onChange={(e) => setEmailMsg(e.target.value)}
              />
            </div>
            {emailError && (
              <div className="text-sm text-red-600">{emailError}</div>
            )}
            {emailSuccess && (
              <div className="text-sm text-green-600">{emailSuccess}</div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <GhostButton onClick={() => setEmailOpen(false)}>
                Cancel
              </GhostButton>
              <SolidButton
                onClick={sendEmail}
                color="blue"
                disabled={sendingEmail}
              >
                {sendingEmail ? "Sending…" : "Send Email"}
              </SolidButton>
            </div>
          </div>
        </div>
      </Modal>

      {/* SMS MODAL */}
      <Modal
        isOpen={smsOpen}
        onClose={() => setSmsOpen(false)}
        className="max-w-lg"
      >
        <div className="p-6 bg-white rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Send Link via SMS</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">
                Numbers (comma, space, or newline separated)
              </label>
              <textarea
                className="w-full border rounded px-3 py-2"
                rows={3}
                value={smsTo}
                onChange={(e) => setSmsTo(e.target.value)}
                placeholder="+6421..., 021..., 614..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <textarea
                className="w-full border rounded px-3 py-2"
                rows={5}
                value={smsMsg}
                onChange={(e) => setSmsMsg(e.target.value)}
              />
            </div>
            {smsError && <div className="text-sm text-red-600">{smsError}</div>}
            {smsSuccess && (
              <div className="text-sm text-green-600">{smsSuccess}</div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <GhostButton onClick={() => setSmsOpen(false)}>
                Cancel
              </GhostButton>
              <SolidButton
                onClick={sendSms}
                color="green"
                disabled={sendingSms}
              >
                {sendingSms ? "Sending…" : "Send SMS"}
              </SolidButton>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
