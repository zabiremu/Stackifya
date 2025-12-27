// src/pages/Profile-Form/FormSubmission.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import LoadingSpinner from "../../components/ui/loader/spinner";
import {
  fetchSingleForm,
  submitForm,
} from "../../redux/features/profile-form/slice";

import type {
  Section,
  SectionField,
  Option,
  TextAreaField,
  FileField,
  RadioField,
  TextField,
} from "./schemaPresets";
import {
  SECTION_PRESETS,
  LEGACY_SECTION_ALIASES,
  buildDefaultSchema,
} from "./schemaPresets";

/* ============================ utils ============================ */
const keyForToken = (token: string) => `profile_submission:${token}`;

function throttle<T extends (...args: any[]) => void>(fn: T, ms = 600) {
  let last = 0;
  let t: any;
  return (...args: any[]) => {
    const now = Date.now();
    const remaining = ms - (now - last);
    if (remaining <= 0) {
      clearTimeout(t);
      last = now;
      fn(...args);
    } else {
      clearTimeout(t);
      t = setTimeout(() => {
        last = Date.now();
        fn(...args);
      }, remaining);
    }
  };
}

/* ---------------- FormData for submit (files, radios, etc.) --------------- */
function buildFormDataFromForm(formEl: HTMLFormElement): FormData {
  const fd = new FormData();
  const add = (name: string, value: string | Blob) =>
    fd.append(`payload[${name}]`, value as any);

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
        if (field.multiple)
          Array.from(files).forEach((f) => fd.append(`payload[${name}][]`, f));
        else fd.append(`payload[${name}]`, files[0]);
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
      if (field.multiple)
        Array.from(field.selectedOptions).forEach((opt) =>
          fd.append(`payload[${name}][]`, opt.value)
        );
      else add(name, field.value ?? "");
    }
  });

  // Back-compat: salary → hourly_rate clamp
  const salaryEl = formEl.elements.namedItem(
    "driver_profile_salary"
  ) as HTMLInputElement | null;
  if (salaryEl) {
    const raw = Number(salaryEl.value);
    const clean = Number.isFinite(raw) ? Math.max(10, Math.min(200, raw)) : 0;
    fd.set("payload[hourly_rate]", clean.toFixed(2));
  }
  return fd;
}

/* ---------------- LocalStorage serialize/restore (no files) --------------- */
type PlainValues = Record<string, string | string[]>;

function serializeFormToPlain(formEl: HTMLFormElement): PlainValues {
  const out: PlainValues = {};
  Array.from(formEl.elements).forEach((el) => {
    const field = el as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement;
    const name = (field.getAttribute("name") || "").trim();
    if (!name || field.hasAttribute("disabled")) return;

    if (field instanceof HTMLInputElement) {
      const type = (field.type || "").toLowerCase();
      if (type === "file") return;
      if (type === "radio") {
        if (field.checked) out[name] = field.value;
        return;
      }
      if (type === "checkbox") {
        const cur = (out[name] as string[] | undefined) ?? [];
        if (field.checked) out[name] = [...cur, field.value || "true"];
        else if (!out[name]) out[name] = cur;
        return;
      }
      out[name] = field.value ?? "";
      return;
    }
    if (field instanceof HTMLTextAreaElement) {
      out[name] = field.value ?? "";
      return;
    }
    if (field instanceof HTMLSelectElement) {
      if (field.multiple)
        out[name] = Array.from(field.selectedOptions).map((o) => o.value);
      else out[name] = field.value ?? "";
    }
  });
  return out;
}

function applyPlainToForm(formEl: HTMLFormElement, values: PlainValues) {
  if (!values) return;
  Object.entries(values).forEach(([name, val]) => {
    const controls = formEl.elements.namedItem(name);
    if (!controls) return;

    const list: Element[] = [];
    if ((controls as any).length && (controls as any).item) {
      const nodeList = controls as unknown as RadioNodeList;
      for (let i = 0; i < (nodeList as any).length; i++) {
        list.push((nodeList as any).item(i) as Element);
      }
    } else list.push(controls as Element);

    list.forEach((el) => {
      const field = el as
        | HTMLInputElement
        | HTMLTextAreaElement
        | HTMLSelectElement;
      if (field instanceof HTMLInputElement) {
        const type = (field.type || "").toLowerCase();
        if (type === "radio") field.checked = String(val) === field.value;
        else if (type === "checkbox") {
          const arr = Array.isArray(val) ? val : [String(val)];
          field.checked = arr.includes(field.value || "true");
        } else if (type !== "file") field.value = String(val ?? "");
        return;
      }
      if (field instanceof HTMLTextAreaElement) {
        field.value = String(val ?? "");
        return;
      }
      if (field instanceof HTMLSelectElement) {
        if (field.multiple) {
          const arr = Array.isArray(val) ? val : [String(val)];
          Array.from(field.options).forEach(
            (opt) => (opt.selected = arr.includes(opt.value))
          );
        } else field.value = String(val ?? "");
      }
    });
  });
}

/* ============================ field UI ============================ */
function FieldRenderer({ field }: { field: SectionField }) {
  const id = `${field.name}_${Math.random().toString(36).slice(2, 8)}`;
  const label = field.label ?? field.name;

  if (field.type === "textarea") {
    const f = field as TextAreaField;
    return (
      <div className="mb-4">
        <label htmlFor={id} className="block text-sm font-medium mb-1">
          {label}
          {field.required && " *"}
        </label>
        <textarea
          id={id}
          name={field.name}
          required={field.required}
          rows={f.rows ?? 3}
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
        <label className="block text-sm font-medium mb-1">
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

  if (field.type === "note") {
    // const f = field as unknown as TextField;
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">
          {label}
          {field.required && " *"}
        </label>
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
        <p className="block text-sm font-medium mb-2">
          {label}
          {field.required && " *"}
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {f.options.map((opt) => (
            <label key={opt.value} className="inline-flex items-center text-sm">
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
    const f = field as any;
    return (
      <div className="mb-4">
        <p className="block text-sm font-medium mb-2">
          {label}
          {field.required && " *"}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {f.options.map((opt: Option) => (
            <label key={opt.value} className="inline-flex items-center text-sm">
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

  const t = field as TextField;
  const isSalary = field.name === "driver_profile_salary";
  return (
    <div className="mb-4">

      {field.type == "select" ? (
        <>
          <label htmlFor={id} className="block text-sm font-medium mb-1">
            {field.label}
            {field.required && " *"}
          </label>
          <select
            id={id}
            name={field.name}
            multiple={field.multiple}
            required={field.required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {field.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </>
      ) : (
        <>
          <label htmlFor={id} className="block text-sm font-medium mb-1">
            {label}
            {field.required && " *"}
          </label>
          < input
            id={id}
            name={field.name}
            type={t.type}
            required={field.required}
            min={isSalary ? 10 : undefined}
            max={isSalary ? 200 : undefined}
            step={isSalary ? "0.01" : undefined}
            inputMode={isSalary ? "decimal" : undefined}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </>
      )}

    </div>
  );
}

/* --------------------- Section card w/ gradient header -------------------- */
function SectionCard({
  section,
  anchorRef,
}: {
  section: Section;
  anchorRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div ref={anchorRef} className="rounded-2xl border bg-white shadow-sm">
      <div
        className="rounded-t-2xl px-4 py-3 text-white"
        style={{
          backgroundImage:
            "linear-gradient(145deg, var(--e-global-color-accent,#5D66F0) 0%, var(--e-global-color-93646c4,#799DEF) 100%)",
        }}
      >
        <div className="font-semibold">{section.title}</div>
      </div>
      {(section as any)?.type === "note" ? (
        <div className="px-4 py-4">
          {section.fields.map((f) => (
            <FieldRenderer key={`${section.key}-${f.name}`} field={f} />
          ))}
        </div>
      )
        : (
          <div className="px-4 py-4">
            {section.fields.map((f) => (
              <FieldRenderer key={`${section.key}-${f.name}`} field={f} />
            ))}
          </div>
        )
      }

    </div>
  );
}

/* ============================ Main ============================ */
export default function FormSubmission() {
  const dispatch = useAppDispatch();
  const { currentForm, status, error } = useAppSelector((s) => s.profileForm);
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const token = params.get("token") || "";
  const navigate = useNavigate();

  const formRef = useRef<HTMLFormElement | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [localBanner, setLocalBanner] = useState<string>("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [fabHidden, setFabHidden] = useState(false);

  // Fetch once
  useEffect(() => {
    if (token) dispatch(fetchSingleForm({ token }));
  }, [token, dispatch]);

  // Build schema
  const schema: Section[] = useMemo(() => {
    const raw = (currentForm as any)?.schema;
    let saved: Section[] = [];
    if (typeof raw === "string") {
      try {
        saved = JSON.parse(raw);
      } catch { }
    } else if (Array.isArray(raw)) {
      saved = raw;
    }
    if (saved && saved.length) return saved;

    const selectedRaw: string[] = Array.isArray((currentForm as any)?.sections)
      ? (currentForm as any).sections
      : [];
    const norm = selectedRaw.map((k) => LEGACY_SECTION_ALIASES[k] ?? k);
    return buildDefaultSchema(
      norm.length ? norm : Object.keys(SECTION_PRESETS)
    );
  }, [currentForm]);

  // Anchors + scrollspy
  const anchorsRef = useRef<Record<string, HTMLDivElement | null>>({});
  useEffect(() => {
    const entries = Object.keys(anchorsRef.current)
      .map((k) => anchorsRef.current[k])
      .filter(Boolean) as Element[];
    if (!entries.length) return;

    const io = new IntersectionObserver(
      (items) => {
        const best = items
          .filter((o) => o.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) {
          const el = best.target as HTMLDivElement;
          const key = el.dataset.key || null;
          if (key) setActiveKey(key);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    entries.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [schema]);

  // Restore local values
  useEffect(() => {
    if (!formRef.current || !token) return;
    const raw = localStorage.getItem(keyForToken(token));
    if (!raw) return;
    try {
      const values = JSON.parse(raw) as PlainValues;
      setTimeout(() => applyPlainToForm(formRef.current!, values), 0);
      setLocalBanner("Restored unsent progress from this device.");
    } catch { }
  }, [token, schema]);

  // Autosave
  useEffect(() => {
    if (!formRef.current || !token) return;
    const handler = throttle(() => {
      if (!formRef.current) return;
      const plain = serializeFormToPlain(formRef.current);
      localStorage.setItem(keyForToken(token), JSON.stringify(plain));
      setLocalBanner("Progress saved locally.");
    }, 700);

    const f = formRef.current;
    f.addEventListener("input", handler as any, true);
    f.addEventListener("change", handler as any, true);
    return () => {
      f.removeEventListener("input", handler as any, true);
      f.removeEventListener("change", handler as any, true);
    };
  }, [token]);

  // Mobile FAB show/hide on scroll
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > lastY + 8) setFabHidden(true);
      else if (y < lastY - 8) setFabHidden(false);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const saveNow = () => {
    if (!formRef.current || !token) return;
    const plain = serializeFormToPlain(formRef.current);
    localStorage.setItem(keyForToken(token), JSON.stringify(plain));
    setLocalBanner("Progress saved locally.");
  };
  const clearLocal = () => {
    if (!token) return;
    localStorage.removeItem(keyForToken(token));
    setLocalBanner("Local copy cleared. (This does not submit the form.)");
  };

  // Submit
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!token) return;
    const fd = buildFormDataFromForm(e.currentTarget);
    dispatch(submitForm({ token, formData: fd }))
      .unwrap()
      .then(() => {
        localStorage.removeItem(keyForToken(token));
        navigate("/form-success");
      })
      .catch(() => console.error(error));
  };

  // States
  if (status === "loading") {
    return (
      <div className="flex justify-center items-center h-screen w-screen">
        <div>
          <LoadingSpinner size="lg" />
          <p className="italic mt-2">preparing your form…</p>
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

  /* ============================ layout ============================ */
  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header / logo */}
        <div className="mb-6 text-center">
          <img
            className="mx-auto h-14"
            src="https://driverecruitment.co.nz/wp-content/plugins/drive-recruitment-form-generator/public/images/dr-logo.png"
            alt="Logo"
          />
          <p className="text-gray-600 mt-2">Please complete the form below.</p>
        </div>

        {/* Layout: sidebar left (desktop), sheet/FAB (mobile) */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar (desktop only) */}
          <aside className="hidden lg:block lg:sticky lg:top-4 h-max lg:w-64 xl:w-72 shrink-0">
            <div className="bg-white border rounded-xl shadow-sm p-3">
              <div className="text-xs text-gray-600 mb-2 min-h-[1rem]">
                {localBanner}
              </div>

              {/* Section links: one-per-line, compact */}
              <nav className="space-y-1">
                {schema.map((s) => {
                  const isActive =
                    activeKey === s.key ||
                    (!activeKey && s.key === schema[0]?.key);
                  return (
                    <button
                      key={s.key}
                      onClick={() => {
                        const el = anchorsRef.current[s.key];
                        if (el) {
                          window.scrollTo({
                            top:
                              el.getBoundingClientRect().top +
                              window.scrollY -
                              72,
                            behavior: "smooth",
                          });
                        }
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-md text-xs border ${isActive
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      {s.title}
                    </button>
                  );
                })}
              </nav>

              {/* Actions */}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={saveNow}
                  className="flex-1 px-2.5 py-2 rounded-md border text-xs hover:bg-gray-50"
                >
                  Save Progress
                </button>
                <button
                  type="button"
                  onClick={clearLocal}
                  className="flex-1 px-2.5 py-2 rounded-md border text-xs text-red-600 hover:bg-red-50"
                >
                  Clear
                </button>
              </div>
            </div>
          </aside>

          {/* Form Content */}
          <main className="flex-1 min-w-0">
            <form
              ref={formRef}
              method="POST"
              onSubmit={onSubmit}
              className="space-y-6"
            >

              {schema.map((section) => (
                <SectionCard
                  key={section.key}
                  section={section}
                  anchorRef={(el) => {
                    if (el) el.dataset.key = section.key;
                    anchorsRef.current[section.key] = el;
                  }}
                />
              ))}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Submit
                </button>
                <p className="text-xs text-center text-gray-500 mt-2">
                  Your progress is auto-saved to this device (except file
                  uploads).
                </p>
              </div>
            </form>
          </main>
        </div>
      </div>

      {/* Mobile Sections FAB */}
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        className={`lg:hidden fixed right-4 bottom-4 z-40 rounded-full shadow-lg px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-transform ${fabHidden ? "translate-y-24" : "translate-y-0"
          }`}
        aria-label="Open sections"
      >
        Sections
      </button>

      {/* Mobile bottom sheet */}
      {mobileNavOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
          {/* Sheet */}
          <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
            <div className="mx-auto max-w-6xl px-4 pb-6">
              <div className="rounded-t-2xl bg-white shadow-2xl border">
                <div className="flex items-center justify-between px-4 py-3 border-b">
                  <div className="font-medium">Jump to section</div>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="text-sm text-gray-500 hover:text-gray-800"
                  >
                    Close
                  </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto p-3 space-y-2">
                  {schema.map((s) => (
                    <button
                      key={s.key}
                      onClick={() => {
                        const el = anchorsRef.current[s.key];
                        if (el) {
                          setMobileNavOpen(false);
                          setTimeout(() => {
                            window.scrollTo({
                              top:
                                el.getBoundingClientRect().top +
                                window.scrollY -
                                72,
                              behavior: "smooth",
                            });
                          }, 120);
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm border ${activeKey === s.key
                        ? "bg-blue-600 text-white border-blue-600"
                        : "hover:bg-gray-50"
                        }`}
                    >
                      {s.title}
                    </button>
                  ))}
                </div>

                <div className="px-4 pt-2 pb-4 border-t flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      saveNow();
                    }}
                    className="flex-1 px-3 py-2 rounded-md border text-sm hover:bg-gray-50"
                  >
                    Save Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      clearLocal();
                    }}
                    className="flex-1 px-3 py-2 rounded-md border text-sm text-red-600 hover:bg-red-50"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
