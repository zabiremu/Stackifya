// src/pages/Profile-Form/FormBuilder.tsx
import { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import api from "../../api/apiService";
import toast from "react-hot-toast";
import { fetchSingleForm } from "../../redux/features/profile-form/slice";

// Presets + types
import {
  SECTION_PRESETS, // Record<string, Section>
  LEGACY_SECTION_ALIASES,
  loadAndInjectPresets,
  deletePresetSection,
  savePresetSectionSchema,
  type Section,
  type SectionField,
  type Option,
} from "./schemaPresets";
import { FormSection } from "../../api/formSections";

/* =============================================================================
   Admin fetch/save fallbacks
============================================================================= */
async function fetchFormAdmin(apiClient: any, id: number) {
  try {
    const r = await apiClient.get("/get-profile-detail", { params: { id } });
    return r?.data?.data ?? r?.data ?? null;
  } catch { }
  try {
    const r = await apiClient.get(`/new-candidate-profile/${id}`);
    return r?.data?.data ?? r?.data ?? null;
  } catch { }
  return null;
}

async function saveSchemaAdmin(apiClient: any, id: number, schema: any) {
  const payload = { schema };
  try {
    await apiClient.put(`/new-candidate-profile/${id}/schema`, payload);
    return;
  } catch { }
  try {
    await apiClient.put(`/update-profile-schema/${id}`, payload);
    return;
  } catch { }
  try {
    await apiClient.post(`/update-profile-schema`, { id, ...payload });
    return;
  } catch { }
  throw new Error("Failed to save schema to any known endpoint.");
}

/* =============================================================================
   Small utilities
============================================================================= */
const deepClone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const copy = arr.slice();
  const [x] = copy.splice(from, 1);
  copy.splice(to, 0, x);
  return copy;
}

// (removed unused variable)
const presetByKey: Record<string, Section> = SECTION_PRESETS;

const FIELD_TYPES: Array<SectionField["type"]> = [
  "text",
  "email",
  "tel",
  "date",
  "number",
  "textarea",
  "file",
  "radio",
  "checkbox",
  "select",
  "note", // 👈 add this
];

function parseOptionsCSV(s: string): Option[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',' || ch === '\n' || ch === ';') {
        const t = cur.trim();
        if (t) out.push(t);
        cur = '';
      } else {
        cur += ch;
      }
    }
  }
  const tail = cur.trim();
  if (tail) out.push(tail);
  return out.map((x) => ({ label: x, value: x }));
}

function stringifyOptionsCSV(opts: Option[]): string {
  const q = (s: string) => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  return (opts ?? []).map((o) => q(o.label)).join(', ');
}

/** Coerce a field to a specific type while keeping valid properties only */
function coerceFieldType(
  f: SectionField,
  t: SectionField["type"]
): SectionField {
  const base = {
    name: f.name,
    label: f.label,
    required: f.required,
    help: f.help,
  } as any;

  switch (t) {
    case "text":
    case "email":
    case "tel":
    case "date":
    case "number":
      return { ...base, type: t };
    case "textarea":
      return { ...base, type: "textarea", rows: (f as any).rows ?? 3 };
    case "file":
      return {
        ...base,
        type: "file",
        accept: (f as any).accept,
        multiple: !!(f as any).multiple,
      };
    case "radio":
    case "checkbox":
      return { ...base, type: t, options: (f as any).options ?? [] };
    case "select":
      return {
        ...base,
        type: "select",
        options: (f as any).options ?? [],
        multiple: !!(f as any).multiple,
      };
    case "note":
      // no extra props, just a note
      return { ...base, type: "note" };
  }
}


/* =============================================================================
   FieldCard – edit + drag single field
============================================================================= */
function FieldCard({
  field,
  onChange,
  onRemove,
  index,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  dragging,
}: {
  field: SectionField;
  onChange: (next: SectionField) => void;
  onRemove: () => void;
  index: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  dragging: boolean;
}) {
  const isChoice =
    field.type === "radio" ||
    field.type === "checkbox" ||
    field.type === "select";
  const choiceField = field as Extract<
    SectionField,
    { options: Option[]; multiple?: boolean }
  >;
  const [optionsText, setOptionsText] = useState<string>(stringifyOptionsCSV(choiceField.options ?? []));
  useEffect(() => {
    setOptionsText(stringifyOptionsCSV(choiceField.options ?? []));
  }, [choiceField.options]);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(index, e)}
      onDragOver={(e) => onDragOver(index, e)}
      onDrop={(e) => onDrop(index, e)}
      className={`rounded-xl border bg-white p-3 shadow-sm transition
                  ${dragging ? "opacity-70 border-brand-500" : "border-gray-200"
        }`}
    >
      {field.type === "note" ? (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="cursor-grab select-none text-xs px-2 py-0.5 rounded bg-gray-100"
                title="Drag to reorder"
                aria-label="Drag handle"
              >
                ⠿
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100">
                #{index + 1}
              </span>
              <input
                className="px-2 py-1 rounded border text-sm w-[220px]"
                value={field.label ?? ""}
                placeholder="Label"
                onChange={(e) => onChange({ ...field, label: e.target.value })}
              />
              <input
                className="px-2 py-1 rounded border text-sm w-[200px]"
                value={field.name}
                placeholder="name"
                onChange={(e) => onChange({ ...field, name: e.target.value })}
              />
              <select
                className="px-2 py-1 rounded border text-sm"
                value={field.type}
                onChange={(e) =>
                  onChange(
                    coerceFieldType(field, e.target.value as SectionField["type"])
                  )
                }
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <label className="text-xs inline-flex items-center gap-1 ml-2">
                <input
                  type="checkbox"
                  checked={!!field.required}
                  onChange={(e) =>
                    onChange({ ...field, required: e.target.checked })
                  }
                />
                required
              </label>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={onMoveUp}
                title="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={onMoveDown}
                title="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border text-red-600 hover:bg-red-50"
                onClick={onRemove}
                title="Remove field"
              >
                Delete
              </button>
            </div>
          </div>
          {/* Extra controls */}
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="px-2 py-1 rounded border text-sm"
              placeholder="Help / hint text"
              value={field.help ?? ""}
              onChange={(e) => onChange({ ...field, help: e.target.value })}
            />
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="cursor-grab select-none text-xs px-2 py-0.5 rounded bg-gray-100"
                title="Drag to reorder"
                aria-label="Drag handle"
              >
                ⠿
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100">
                #{index + 1}
              </span>
              <input
                className="px-2 py-1 rounded border text-sm w-[220px]"
                value={field.label ?? ""}
                placeholder="Label"
                onChange={(e) => onChange({ ...field, label: e.target.value })}
              />
              <input
                className="px-2 py-1 rounded border text-sm w-[200px]"
                value={field.name}
                placeholder="name"
                onChange={(e) => onChange({ ...field, name: e.target.value })}
              />
              <select
                className="px-2 py-1 rounded border text-sm"
                value={field.type}
                onChange={(e) =>
                  onChange(
                    coerceFieldType(field, e.target.value as SectionField["type"])
                  )
                }
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <label className="text-xs inline-flex items-center gap-1 ml-2">
                <input
                  type="checkbox"
                  checked={!!field.required}
                  onChange={(e) =>
                    onChange({ ...field, required: e.target.checked })
                  }
                />
                required
              </label>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={onMoveUp}
                title="Move up"
              >
                ↑
              </button>
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={onMoveDown}
                title="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className="px-2 py-1 text-xs rounded border text-red-600 hover:bg-red-50"
                onClick={onRemove}
                title="Remove field"
              >
                Delete
              </button>
            </div>
          </div>

          {/* Extra controls */}
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              className="px-2 py-1 rounded border text-sm"
              placeholder="Help / hint text"
              value={field.help ?? ""}
              onChange={(e) => onChange({ ...field, help: e.target.value })}
            />

            {field.type === "file" && (
              <input
                className="px-2 py-1 rounded border text-sm"
                placeholder='Accept (e.g. "image/*,.pdf")'
                value={(field as any).accept ?? ""}
                onChange={(e) =>
                  onChange({ ...(field as any), accept: e.target.value })
                }
              />
            )}

            {isChoice && (
              <div className="md:col-span-2">
                <label className="text-xs block mb-1">
                  Options (CSV or new lines)
                </label>
                <div className="flex items-center gap-2">
                  <textarea
                    className="flex-1 px-2 py-1 rounded border text-sm"
                    rows={2}
                    value={optionsText}
                    onChange={(e) => setOptionsText(e.target.value)}
                    onBlur={() =>
                      onChange({
                        ...(field as any),
                        options: parseOptionsCSV(optionsText),
                      })
                    }
                    placeholder="Add options (CSV or new lines)"
                  />
                  {/* <textarea
                className="flex-1 px-2 py-1 rounded border text-sm"
                rows={2}
                value={optionsText}
                onChange={(e) => setOptionsText(e.target.value)}
                onBlur={() =>
                  onChange({
                    ...(field as any),
                    options: parseOptionsCSV(optionsText),
                  })
                }
                placeholder="Add more options (CSV or new lines)"
              /> */}
                </div>
                {field.type === "select" && (
                  <label className="text-xs inline-flex items-center gap-1 mt-1">
                    <input
                      type="checkbox"
                      checked={!!(choiceField as any).multiple}
                      onChange={(e) =>
                        onChange({ ...(field as any), multiple: e.target.checked })
                      }
                    />
                    multiple select
                  </label>
                )}
              </div>
            )}



          </div>
        </>
      )}
    </div>
  );
}

/* =============================================================================
   SectionEditor – edit + drag a section & its fields
============================================================================= */
function SectionEditor({
  section,
  idx,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragOver,
  onDrop,
  dragging,
}: {
  section: Section;
  idx: number;
  onChange: (next: Section) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDragStart: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  onDragOver: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (i: number, e: React.DragEvent<HTMLDivElement>) => void;
  dragging: boolean;
}) {
  const addField = (type: SectionField["type"]) => {
    let base: SectionField;

    switch (type) {
      case "radio":
      case "checkbox":
        base = {
          type,
          name: `${type}_${Math.random().toString(36).slice(2, 7)}`,
          label: type,
          required: false,
          options: [
            { label: "Option A", value: "A" },
            { label: "Option B", value: "B" },
          ],
        };
        break;
      case "select":
        base = {
          type: "select",
          name: `select_${Math.random().toString(36).slice(2, 7)}`,
          label: "Select",
          required: false,
          multiple: false,
          options: [
            { label: "Option A", value: "A" },
            { label: "Option B", value: "B" },
          ],
        };
        break;
      case "textarea":
        base = {
          type: "textarea",
          name: `textarea_${Math.random().toString(36).slice(2, 7)}`,
          label: "Textarea",
          rows: 3,
          required: false,
        };
        break;
      case "file":
        base = {
          type: "file",
          name: `file_${Math.random().toString(36).slice(2, 7)}`,
          label: "File",
          required: false,
          multiple: false,
        };
        break;
      case "note":
        base = {
          type: "note",
          name: `note_${Math.random().toString(36).slice(2, 7)}`,
          label: "Note", // this can be the visible note text
          required: false,
        };
        break;
      default:
        base = {
          type,
          name: `${type}_${Math.random().toString(36).slice(2, 7)}`,
          label: type.charAt(0).toUpperCase() + type.slice(1),
          required: false,
        } as SectionField;
    }

    const next = deepClone(section);
    next.fields.push(base);
    onChange(next);
  };


  const updateField = (i: number, nextField: SectionField) => {
    const next = deepClone(section);
    next.fields[i] = nextField;
    onChange(next);
    if (SECTION_PRESETS[next.key]) {
      (async () => { try { await savePresetSectionSchema(next.key, next.fields); } catch { } })();
    }
  };

  const removeField = (i: number) => {
    const next = deepClone(section);
    next.fields.splice(i, 1);
    onChange(next);
    if (SECTION_PRESETS[next.key]) {
      (async () => { try { await savePresetSectionSchema(next.key, next.fields); } catch { } })();
    }
  };

  const moveField = (from: number, to: number) => {
    if (to < 0 || to >= section.fields.length) return;
    const next = deepClone(section);
    next.fields = moveItem(next.fields, from, to);
    onChange(next);
    if (SECTION_PRESETS[next.key]) {
      (async () => { try { await savePresetSectionSchema(next.key, next.fields); } catch { } })();
    }
  };

  // DnD — fields
  const [dragFieldIndex, setDragFieldIndex] = useState<number | null>(null);
  const handleFieldDragStart = (
    i: number,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    setDragFieldIndex(i);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleFieldDragOver = (
    _i: number,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleFieldDrop = (i: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (dragFieldIndex === null || dragFieldIndex === i) return;
    moveField(dragFieldIndex, i);
    setDragFieldIndex(null);
  };



  const QuickAdds = () => (
    <div className="flex flex-wrap gap-2">
      {[
        "text",
        'note',
        "number",
        "date",
        "tel",
        "email",
        "textarea",
        "file",
        "radio",
        "checkbox",
        "select",
      ].map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => addField(t as SectionField["type"])}
          className="text-xs px-2 py-1 rounded-full border hover:bg-gray-50"
        >
          + {t}
        </button>
      ))}
    </div>
  );

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(idx, e)}
      onDragOver={(e) => onDragOver(idx, e)}
      onDrop={(e) => onDrop(idx, e)}
      className={`rounded-2xl border bg-white shadow-sm transition ${dragging ? "border-brand-500 opacity-90" : "border-gray-200"
        }`}
    >
      {/* Gradient header */}
      <div
        className="flex items-center justify-between px-4 py-3 rounded-t-2xl text-white"
        style={{
          backgroundImage:
            "linear-gradient(145deg, var(--e-global-color-accent, #6366f1) 0%, var(--e-global-color-93646c4, #a855f7) 100%)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="cursor-grab select-none text-xs px-2 py-0.5 rounded bg-white/10 border border-white/20"
            title="Drag to reorder section"
            aria-label="Section drag handle"
          >
            ⠿
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-white/10 border border-white/20">
            Section #{idx + 1}
          </span>
          <input
            className="px-2 py-1 rounded border text-sm w-[340px] bg-white/10 text-white placeholder-white/80 border-white/30"
            value={section.title}
            onChange={(e) => onChange({ ...section, title: e.target.value })}
            placeholder="Section title"
          />
          <code className="text-xs text-white/80">key: {section.key}</code>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMoveUp}
            className="px-2 py-1 text-xs rounded border border-white/30 bg-white/10 hover:bg-white/20 text-white"
            title="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            className="px-2 py-1 text-xs rounded border border-white/30 bg-white/10 hover:bg-white/20 text-white"
            title="Move down"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="px-2 py-1 text-xs rounded border border-white/30 bg-white/10 hover:bg-white/20 text-red-100"
            title="Remove section"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="px-4 py-3">
        <div className="mb-3">
          <QuickAdds />
        </div>

        {section.fields.length === 0 ? (
          <div className="text-sm text-gray-500">
            No fields yet. Add some with the buttons above.
          </div>
        ) : (
          <div className="grid gap-3">
            {section.fields.map((f, i) => (
              <FieldCard
                key={`${section.key}-field-${i}`}
                field={f}
                index={i}
                onChange={(nf) => updateField(i, nf)}
                onRemove={() => removeField(i)}
                onMoveUp={() => moveField(i, i - 1)}
                onMoveDown={() => moveField(i, i + 1)}
                onDragStart={handleFieldDragStart}
                onDragOver={handleFieldDragOver}
                onDrop={handleFieldDrop}
                dragging={dragFieldIndex === i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* =============================================================================
   Main Builder
============================================================================= */
export default function FormBuilder() {
  const { id: idParam } = useParams();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const dispatch = useAppDispatch();

  const { currentForm, status } = useAppSelector((s) => s.profileForm);
  const formId = useMemo(() => {
    const n = Number(idParam);
    return Number.isFinite(n) ? n : NaN;
  }, [idParam]);

  const [adminForm, setAdminForm] = useState<any | null>(null);
  const [schema, setSchema] = useState<Section[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [formSection, setFormSection] = useState<any | null>(null);
  const [presetsLoaded, setPresetsLoaded] = useState(false);
  useEffect(() => {
    fetchData();
    (async () => {
      try {
        await loadAndInjectPresets();
      } finally {
        setPresetsLoaded(true);
      }
    })();
  }, []);

  const fetchData = async () => {
    setLoadingSchema(true);
    try {
      const res = await api.get("/form-sections");
      console.log("Fetched form sections:", res.data);
      setFormSection(res.data);

    } catch (error) {
      console.error("Error fetching data:", error);
      alert("Failed to fetch form sections");
    } finally {
      setLoadingSchema(false);
    }
  };

  // DnD — sections
  const [dragSectionIndex, setDragSectionIndex] = useState<number | null>(null);
  const handleSectionDragStart = (
    i: number,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    setDragSectionIndex(i);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleSectionDragOver = (
    _i: number,
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleSectionDrop = (i: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (dragSectionIndex === null || dragSectionIndex === i) return;
    setSchema((prev) => moveItem(prev, dragSectionIndex, i));
    setDragSectionIndex(null);
  };

  // Load form
  useEffect(() => {
    if (!Number.isFinite(formId)) return;
    (async () => {
      setLoading(true);
      setBanner(null);
      const admin = await fetchFormAdmin(api, formId);
      if (admin) {
        setAdminForm(admin);
        setLoading(false);
        return;
      }
      try {
        await (dispatch as any)(fetchSingleForm({ id: formId } as any));
      } catch {
        setBanner("Failed to fetch form");
      } finally {
        setLoading(false);
      }
    })();
  }, [formId, dispatch]);

  const form = adminForm ?? currentForm ?? null;

  // Initial schema
  useEffect(() => {
    if (!form || !formSection || !presetsLoaded) return;
    const stored: Section[] | undefined = (form as any)?.schema;
    if (Array.isArray(stored) && stored.length) {
      setSchema(stored);
      return;
    }

    // Build schema showing ALL sections from formSection by default
    const builtSchema: Section[] = [];

    formSection.forEach((sectionData: any) => {
      // Check if preset exists for this section
      if (SECTION_PRESETS[sectionData.key]) {
        builtSchema.push(deepClone(SECTION_PRESETS[sectionData.key]));
      } else {
        // Create a new section dynamically
        const dynamicSection: Section = {
          key: sectionData.key,
          title: sectionData.label,
          fields: [], // Empty fields, user can add them
        };
        builtSchema.push(dynamicSection);
      }
    });

    setSchema(builtSchema);
  }, [form, formSection, presetsLoaded]);

  // Auto seed via ?seed=1
  useEffect(() => {
    if (!form || !Number.isFinite(formId) || !formSection) return;
    if (search.get("seed") === "1") {
      (async () => {
        const selected: string[] = Array.isArray((form as any)?.sections)
          ? (form as any).sections
          : [];

        // Build seeded schema with both preset and dynamic sections
        const seeded: Section[] = [];
        selected.forEach((key) => {
          if (SECTION_PRESETS[key]) {
            seeded.push(deepClone(SECTION_PRESETS[key]));
          } else {
            const formSectionData = formSection.find((fs: any) => fs.key === key);
            if (formSectionData) {
              seeded.push({
                key: formSectionData.key,
                title: formSectionData.label,
                fields: [],
              });
            }
          }
        });

        setSchema(seeded);
        try {
          await saveSchemaAdmin(api, formId, seeded);
          setBanner("Schema injected from presets.");
        } catch {
          setBanner("Failed to save seeded schema.");
        }
      })();
    }
  }, [search, form, formId, formSection]);

  // Actions
  const injectPresetsNow = useCallback(async () => {
    if (!form || !Number.isFinite(formId) || !formSection) return;
    await loadAndInjectPresets();
    const selected: string[] = Array.isArray((form as any)?.sections)
      ? (form as any).sections
      : [];
    const norm = selected.map((k) => LEGACY_SECTION_ALIASES[k] ?? k);

    // Build schema with both preset and dynamic sections
    const seeded: Section[] = [];
    const keysToUse = norm.length ? norm : Object.keys(SECTION_PRESETS);

    keysToUse.forEach((key) => {
      if (SECTION_PRESETS[key]) {
        // Use preset if available
        seeded.push(deepClone(SECTION_PRESETS[key]));
      } else {
        // Create dynamic section from formSection
        const formSectionData = formSection.find((fs: any) => fs.key === key);
        if (formSectionData) {
          seeded.push({
            key: formSectionData.key,
            title: formSectionData.label,
            fields: [],
          });
        }
      }
    });

    setSchema(seeded);
    try {
      await saveSchemaAdmin(api, formId, seeded);
      setBanner("Presets injected and saved.");
    } catch {
      setBanner("Failed to save seeded schema.");
    }
  }, [form, formId, formSection]);

  const save = useCallback(async () => {
    if (!Number.isFinite(formId)) return;
    setSaving(true);
    setBanner(null);
    try {
      await saveSchemaAdmin(api, formId, schema);
      setBanner("Saved.");
      console.log("Schema saved successfully!");
      toast.success("Schema saved successfully!", {
        position: "top-right",
        style: {
          zIndex: 9999,
          marginTop: "60px",
        },
      });
    } catch (error) {
      setBanner("Save failed.");
      console.log("Failed to save schema. Please try again.");
      toast.error("Failed to save schema. Please try again.", {
        position: "top-right",
        style: {
          zIndex: 9999,
          marginTop: "60px",
        },
      });
    } finally {
      setSaving(false);
    }
  }, [formId, schema]);

  // Section ops
  const addSectionFromPreset = (key: string) => {
    // Check if section already exists
    if (schema.find((s) => s.key === key)) return; // no dupes

    // First check if preset exists
    if (presetByKey[key]) {
      const next = schema.concat([deepClone(presetByKey[key])]);
      setSchema(next);
      return;
    }

    // If no preset, create dynamic section from formSection
    const formSectionData = formSection?.find((fs: any) => fs.key === key);
    if (formSectionData) {
      const dynamicSection: Section = {
        key: formSectionData.key,
        title: formSectionData.label,
        fields: [], // Empty fields, user can add them manually
      };
      const next = schema.concat([dynamicSection]);
      console.log
      setSchema(next);
    }
  };
  const removeSection = async (idx: number) => {
    const key = schema[idx]?.key;
    if (key && SECTION_PRESETS[key]) {
      try { await deletePresetSection(key); } catch { }
    }
    const next = schema.slice();
    next.splice(idx, 1);
    setSchema(next);
  };
  const updateSection = (idx: number, nextSec: Section) => {
    const next = schema.slice();
    next[idx] = nextSec;
    setSchema(next);
  };
  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= schema.length) return;
    setSchema((prev) => moveItem(prev, from, to));
  };

  // ------------------------------ UI ------------------------------------
  if (loading || status === "loading") {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin border-2 border-gray-300 border-t-transparent rounded-full w-6 h-6 mr-2" />
        <span className="text-gray-600">Loading form…</span>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="p-6 text-center text-red-500">
        {banner || "No form found"}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-10 -mx-4 md:-mx-6 px-4 md:px-6 py-3 bg-white/80 backdrop-blur border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/new-candidate-profile/create")}
            className="px-3 py-2 rounded border hover:bg-gray-50 inline-flex items-center gap-2"
            title="Back to Create Forms"
          >
            <span aria-hidden>←</span>
            <span>Back</span>
          </button>
          <h1 className="text-lg md:text-xl font-semibold">
            Form Builder — ID #{String((form as any)?.id ?? formId)}
          </h1>
          {banner && <span className="text-sm text-gray-600">· {banner}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={injectPresetsNow}
            className="px-3 py-2 rounded border hover:bg-gray-50"
            title="Inject presets based on selected sections"
          >
            Inject Presets
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="px-3 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            title="Save schema"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {/* Add Section */}
      <div className="my-4">
        <details className="rounded-xl border bg-white">
          <summary className="cursor-pointer select-none px-4 py-3 font-medium">
            + Add Section from Presets
          </summary>
          <div className="p-4 pt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {loadingSchema ? (
              <div className="text-sm text-gray-500 col-span-full">
                Loading sections...
              </div>
            ) : !formSection || formSection.length === 0 ? (
              <div className="text-sm text-gray-500 col-span-full">
                No sections available.
              </div>
            ) : (
              formSection
                .filter((section: any) => !schema.find((s) => s.key === section.key))
                .map((section: FormSection) => (
                  <button
                    key={section.key}
                    type="button"
                    onClick={() => addSectionFromPreset(section.key)}
                    className="text-left px-3 py-2 rounded-lg border hover:bg-gray-50"
                    title={`Add ${section.key}`}
                  >
                    <div className="font-medium">{section.label}</div>
                    <div className="text-xs text-gray-500">key: {section.key}</div>
                  </button>
                ))
            )}
          </div>
        </details>
      </div>

      {/* Sections (drag to reorder) */}
      <div className="grid gap-4">
        {schema.length === 0 ? (
          <div className="rounded-xl border bg-white p-6 text-gray-500">
            No sections yet. Click “Inject Presets” or “Add Section from
            Presets”.
          </div>
        ) : (
          schema.map((sec, i) => (
            <SectionEditor
              key={sec.key}
              section={sec}
              idx={i}
              onChange={(next) => updateSection(i, next)}
              onRemove={() => removeSection(i)}
              onMoveUp={() => moveSection(i, i - 1)}
              onMoveDown={() => moveSection(i, i + 1)}
              onDragStart={handleSectionDragStart}
              onDragOver={handleSectionDragOver}
              onDrop={handleSectionDrop}
              dragging={dragSectionIndex === i}
            />
          ))
        )}
      </div>

      {/* Footer save */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
