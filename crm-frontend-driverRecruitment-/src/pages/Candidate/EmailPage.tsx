import { useEffect, useMemo, useState } from "react";
import { emailApi, EmailCandidate, EmailFilters, EmailCandidatesResponse } from "../../api/email";
import apiService from "../../api/apiService";
import { QuickResponses } from "../../components/QuickResponses";

type Option = { id: number | string; name: string };

// --------------------------
// Helpers
// --------------------------

function parseEmails(value: string): string[] {
  return value
    .split(/[\s,\n]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function validateEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

function unwrap<T>(resp: { data: T } | T): T {
  return (resp && typeof resp === "object" && "data" in (resp as Record<string, unknown>))
    ? (resp as { data: T }).data
    : (resp as T);
}

// --------------------------
// Component
// --------------------------

type FilterState = {
  q: string;
  industry: number | 0;
  role: number | 0;
  area: number | 0;
  klass: number | 0;
  availability: string;
  roster: boolean;
  contractor: boolean;
  hasEmail: boolean;
};

const initialFilters: FilterState = {
  q: "",
  industry: 0,
  role: 0,
  area: 0,
  klass: 0,
  availability: "",
  roster: false,
  contractor: false,
  hasEmail: false,
};

export function BulkEmailCandidates() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [all, setAll] = useState<EmailCandidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [extraEmails, setExtraEmails] = useState("");
  const [flash, setFlash] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [meta, setMeta] = useState<{ total: number; current_page: number; last_page: number; from: number | null; to: number | null }>({ total: 0, current_page: 1, last_page: 1, from: null, to: null });

  // Dropdown options
  const [industries, setIndustries] = useState<Option[]>([]);
  const [roles, setRoles] = useState<Option[]>([]);
  const [areas, setAreas] = useState<Option[]>([]);
  const [classes, setClasses] = useState<Option[]>([]);
  const [availabilityOptions, setAvailabilityOptions] = useState<string[]>([]);

  // Load dropdown options
  useEffect(() => {
    async function loadOptions() {
      try {
        const [indRes, roleRes, areaRes, classRes] = await Promise.all([
          apiService.get("/client-industry-list"),
          apiService.get("/candidate-role-list"),
          apiService.get("/candidate-area-list"),
          apiService.get("/candidate-class-list"),
        ]);

        const toArray = (res: unknown): unknown[] => {
          const data = (res as { data?: unknown })?.data ?? res;
          return Array.isArray(data) ? data : [];
        };
        const mapOptions = (list: unknown[]): Option[] =>
          list.map((item) => {
            const obj = item as { id: number | string; name: string };
            return { id: obj.id, name: obj.name };
          });

        setIndustries(mapOptions(toArray(indRes)));
        setRoles(mapOptions(toArray(roleRes)));
        setAreas(mapOptions(toArray(areaRes)));
        setClasses(mapOptions(toArray(classRes)));
      } catch (error) {
        console.error("Failed to load dropdown options:", error);
      }
    }
    loadOptions();
  }, []);

  // Load candidates based on filters
  useEffect(() => {
    async function loadCandidates() {
      setLoading(true);
      try {
        const apiFilters: EmailFilters = {
          search: filters.q || undefined,
          industry_id: filters.industry || undefined,
          role_id: filters.role || undefined,
          area_id: filters.area || undefined,
          class_id: filters.klass || undefined,
          availability: filters.availability || undefined,
          in_roster: filters.roster || undefined,
          contractor: filters.contractor || undefined,
          has_email: filters.hasEmail || undefined,
          page,
          per_page: perPage,
        };

        const response = await emailApi.getCandidates(apiFilters);
        const data: EmailCandidatesResponse = unwrap<EmailCandidatesResponse>(response as { data: EmailCandidatesResponse } | EmailCandidatesResponse);
        const candidateList = data?.candidates ?? [];
        
        setAll(candidateList);
        setMeta({
          total: data?.total ?? 0,
          current_page: data?.current_page ?? page,
          last_page: data?.last_page ?? 1,
          from: data?.from ?? null,
          to: data?.to ?? null,
        });

        // Extract unique availability values for dropdown on first load
        if (availabilityOptions.length === 0) {
          const availSet = new Set<string>();
          candidateList.forEach((c: EmailCandidate) => {
            if (c.availability) availSet.add(c.availability);
          });
          setAvailabilityOptions(Array.from(availSet).sort());
        }
      } catch (error) {
        console.error("Failed to load candidates:", error);
        setFlash({ type: "err", msg: "Failed to load candidates" });
      } finally {
        setLoading(false);
      }
    }
    loadCandidates();
  }, [filters, page, perPage, availabilityOptions.length]);

  const filtered = all;

  function toggleAll(on: boolean) {
    if (on) {
      setSelectedIds(new Set(filtered.map((c) => c.id)));
    } else {
      setSelectedIds(new Set());
    }
  }

  function toggleRow(id: number, on: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const selectedEmails: string[] = useMemo(() => {
    const emails = filtered
      .filter((c) => selectedIds.has(c.id))
      .map((c) => c.email)
      .filter((email): email is string => !!email && validateEmail(email));
    return Array.from(new Set(emails));
  }, [filtered, selectedIds]);

  const selectedNames: string[] = useMemo(() => {
    return filtered.filter((c) => selectedIds.has(c.id)).map((c) => c.name).filter(Boolean);
  }, [filtered, selectedIds]);

  async function handleSend() {
    const fromTable = selectedEmails;
    const extra = parseEmails(extraEmails)
      .filter((email) => validateEmail(email));

    const merged = Array.from(new Set([...fromTable, ...extra]));

    if (merged.length === 0) {
      setFlash({ type: "err", msg: "Select candidates or add at least one email address." });
      return;
    }
    if (!subject.trim()) {
      setFlash({ type: "err", msg: "Enter an email subject." });
      return;
    }
    if (!message.trim()) {
      setFlash({ type: "err", msg: "Type a message first." });
      return;
    }

    try {
      const response = await emailApi.send({
        emails: merged,
        subject: subject.trim(),
        message: message.trim(),
      });
      const successMessage =
        (typeof response === "object" && response !== null && "message" in (response as unknown as Record<string, unknown>))
          ? String((response as unknown as Record<string, unknown>).message)
          : "Emails sent successfully.";
      setFlash({ type: "ok", msg: successMessage });
      setSubject("");
      setMessage("");
      setExtraEmails("");
      setSelectedIds(new Set());
    } catch (e: unknown) {
      const errorMessage =
        typeof e === "string"
          ? e
          : e instanceof Error
          ? e.message
          : "Send failed. Please try again.";
      setFlash({ type: "err", msg: errorMessage });
    }
  }

  async function handleOpenEmailClient() {
    const baseEmails = selectedEmails;
    const extra = parseEmails(extraEmails)
      .filter((email) => validateEmail(email));
    const merged = Array.from(new Set([...baseEmails, ...extra]));

    if (merged.length === 0) {
      setFlash({ type: "err", msg: "Select at least one contact." });
      return;
    }

    try {
      const response = await emailApi.getPortalUrl({
        emails: merged,
        subject: subject.trim() || undefined,
        message: message.trim() || undefined,
      });

      const data = unwrap<{ url?: string }>(response as { data: { url?: string } } | { url?: string });
      const mailtoUrl: string | undefined = data?.url;

      if (!mailtoUrl) {
        const fallback = (typeof response === "object" && response !== null && "message" in (response as unknown as Record<string, unknown>))
          ? String((response as unknown as Record<string, unknown>).message)
          : "Email client not available.";
        throw new Error(fallback);
      }

      window.location.href = mailtoUrl;

      const successMessage =
        (typeof response === "object" && response !== null && "message" in (response as unknown as Record<string, unknown>))
          ? String((response as unknown as Record<string, unknown>).message)
          : "Opening email client.";
      setFlash({ type: "ok", msg: successMessage });
    } catch (e: unknown) {
      const errorMessage =
        typeof e === "string"
          ? e
          : e instanceof Error
          ? e.message
          : "Failed to open email client.";
      setFlash({ type: "err", msg: errorMessage });
    }
  }

  function clearFilters() {
    setFilters(initialFilters);
    setPage(1);
  }

  return (
    <div className="max-w-[1280px] mx-auto p-4 sm:p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-1">Email</h2>
        <p className="text-slate-500 mb-4 text-sm">Search, filter, select candidates, compose, and send.</p>

        {flash && (
          <p
            className={`inline-block rounded-full px-3 py-1 border mb-4 ${
              flash.type === "ok"
                ? "border-emerald-200 text-emerald-800"
                : "border-rose-200 text-rose-800"
            }`}
          >
            {flash.msg}
          </p>
        )}

        {/* Filters */}
        <div className="grid grid-cols-12 gap-4 items-end mb-3">
          <div className="col-span-12 flex flex-col sm:flex-row sm:items-center gap-3 sm:flex-wrap">
            <label htmlFor="q" className="text-sm text-slate-600">
              Search
            </label>
            <input
              id="q"
              type="search"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="Name or email…"
              className="w-full sm:flex-1 sm:min-w-[260px] min-w-0 rounded-xl border border-slate-200 px-3 py-2"
            />
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                className="rounded-xl border border-indigo-600 bg-indigo-600 text-white px-4 py-2 w-full sm:w-auto"
                onClick={() => void 0}
              >
                Apply
              </button>
              <button className="rounded-xl border px-4 py-2 w-full sm:w-auto" onClick={clearFilters}>
                Clear
              </button>
            </div>
          </div>

          <div className="col-span-12 grid grid-cols-12 gap-4">
            <SelectCol label="Industry" value={String(filters.industry)} onChange={(v) => setFilters((f) => ({ ...f, industry: Number(v) }))} options={[{ id: 0, name: "(any)" }, ...industries]} />
            <SelectCol label="Role" value={String(filters.role)} onChange={(v) => setFilters((f) => ({ ...f, role: Number(v) }))} options={[{ id: 0, name: "(any)" }, ...roles]} />
            <SelectCol label="Area" value={String(filters.area)} onChange={(v) => setFilters((f) => ({ ...f, area: Number(v) }))} options={[{ id: 0, name: "(any)" }, ...areas]} />
            <SelectCol label="Class" value={String(filters.klass)} onChange={(v) => setFilters((f) => ({ ...f, klass: Number(v) }))} options={[{ id: 0, name: "(any)" }, ...classes]} />

            <div className="col-span-12 flex flex-wrap items-center gap-4">
              <label className="text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={filters.roster}
                  onChange={(e) => setFilters((f) => ({ ...f, roster: e.target.checked }))}
                />
                In roster
              </label>
              <label className="text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={filters.contractor}
                  onChange={(e) => setFilters((f) => ({ ...f, contractor: e.target.checked }))}
                />
                Contractors
              </label>
              <label className="text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={filters.hasEmail}
                  onChange={(e) => setFilters((f) => ({ ...f, hasEmail: e.target.checked }))}
                />
                Has email
              </label>

              <div className="flex-1" />

              <label className="text-sm text-slate-700">Availability</label>
              <select
                className="rounded-xl border border-slate-200 px-3 py-2 w-full sm:max-w-[220px]"
                value={filters.availability}
                onChange={(e) => setFilters((f) => ({ ...f, availability: e.target.value }))}
              >
                <option value="">(any)</option>
                {availabilityOptions.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Split: list + compose */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {/* Left: Table */}
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <button className="border rounded-xl px-3 py-2 w-full sm:w-auto" onClick={() => toggleAll(true)}>
                Select all
              </button>
              <button className="border rounded-xl px-3 py-2 w-full sm:w-auto" onClick={() => toggleAll(false)}>
                Clear
              </button>
              <span className="inline-block border rounded-full px-2 py-1 text-sm ml-1">
                Selected: {selectedIds.size}
              </span>
          </div>

          <div className="border rounded-xl overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    <th className="p-2 sm:p-3 w-10"></th>
                    <th className="p-2 sm:p-3">Name</th>
                    <th className="p-2 sm:p-3">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="p-3 sm:p-4 text-slate-500">
                        Loading…
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-3 sm:p-4 text-slate-500">
                        No results. Adjust or clear filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((r) => (
                      <tr key={r.id} className="border-t">
                        <td className="p-2 sm:p-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(r.id)}
                            onChange={(e) => toggleRow(r.id, e.target.checked)}
                          />
                        </td>
                        <td className="p-2 sm:p-3">{r.name}</td>
                        <td className="p-2 sm:p-3 break-all">{r.email ?? ""}</td>
                      </tr>
                    ))
                  )}
                </tbody>
            </table>
          </div>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-sm text-slate-600">
              Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2">
                <label className="text-sm text-slate-600">Rows</label>
                <select
                  className="rounded-xl border border-slate-200 px-2 py-1"
                  value={perPage}
                  onChange={(e) => { const v = Number(e.target.value); setPerPage(Number.isNaN(v) ? 15 : v); setPage(1); }}
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="border rounded-xl px-3 py-2"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </button>
                <span className="text-sm whitespace-nowrap">
                  Page {page} of {meta.last_page || 1}
                </span>
                <button
                  className="border rounded-xl px-3 py-2"
                  disabled={page >= (meta.last_page || 1)}
                  onClick={() => setPage((p) => Math.min((meta.last_page || p + 1), p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

          {/* Right: Composer */}
          <div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-sm text-slate-700">Subject</label>
                <QuickResponses kind="email" recipientNames={selectedNames} onApply={({ subject: s, message: m }) => { if (s) setSubject(s); setMessage(m); }} />
              </div>
              <input
                type="text"
                className="rounded-xl border border-slate-200 px-3 py-2 w-full"
                placeholder="Email subject…"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <label className="text-sm text-slate-700 mt-1">Message</label>
              <textarea
                className="min-h-[200px] rounded-xl border border-slate-200 px-3 py-2 w-full"
                placeholder="Type your email message…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <label className="text-sm text-slate-700 mt-1">Additional emails</label>
              <input
                className="rounded-lg border border-slate-200 px-3 py-2 w-full"
                placeholder="email@example.com, another@example.com"
                value={extraEmails}
                onChange={(e) => setExtraEmails(e.target.value)}
              />
              <small className="text-slate-500">Tip: separate with commas, spaces, or new lines</small>

              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <button className="border bg-indigo-600 text-white rounded-xl px-4 py-2 border-indigo-600 w-full sm:w-auto" onClick={handleSend}>
                  Send
                </button>
                <button className="border rounded-xl px-4 py-2 w-full sm:w-auto" onClick={handleOpenEmailClient}>
                  Open in Email Client
                </button>
                <span className="inline-block border rounded-full px-2 py-1 text-sm">
                  {selectedEmails.length} recipients
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SelectCol({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
}) {
  return (
    <div className="col-span-12 md:col-span-6 lg:col-span-3">
      <label className="block text-sm text-slate-700 mb-1">{label}</label>
      <select
        className="w-full rounded-xl border border-slate-200 px-3 py-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.id} value={String(o.id)}>
            {o.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default BulkEmailCandidates;
