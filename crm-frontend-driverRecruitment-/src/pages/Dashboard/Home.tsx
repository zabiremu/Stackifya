import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/apiService";
import PageMeta from "../../components/common/PageMeta";
import EcommerceMetrics from "../../components/ecommerce/EcommerceMetrics";
import MonthlySalesChart from "../../components/ecommerce/MonthlySalesChart";
import StatisticsChart from "../../components/ecommerce/StatisticsChart";
import MonthlyTarget from "../../components/ecommerce/MonthlyTarget";
import RecentOrders from "../../components/ecommerce/RecentOrders";
import LoadingSpinner from "../../components/ui/loader/spinner";

type Tone = "blue" | "green" | "purple" | "amber";

type QuickCard = {
  title: string;
  description?: string;
  to: string;
  icon: React.ReactNode;
  tone: Tone;
};

type CandidateMini = {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
};

const toneClasses: Record<Tone, { wrap: string; icon: string; pill: string }> = {
  blue: {
    wrap: "bg-blue-50 dark:bg-blue-500/10",
    icon: "text-blue-700 dark:text-blue-300",
    pill: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
  },
  green: {
    wrap: "bg-green-50 dark:bg-green-500/10",
    icon: "text-green-700 dark:text-green-300",
    pill: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
  },
  purple: {
    wrap: "bg-purple-50 dark:bg-purple-500/10",
    icon: "text-purple-700 dark:text-purple-300",
    pill: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300",
  },
  amber: {
    wrap: "bg-amber-50 dark:bg-amber-500/10",
    icon: "text-amber-700 dark:text-amber-300",
    pill: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
};

const quickCards: QuickCard[] = [
  {
    title: "All Candidates",
    description: "View and search all candidates",
    to: "/candidates",
    tone: "blue",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-6"
      >
        <path d="M16.5 6.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
        <path
          fillRule="evenodd"
          d="M3 20.25a8.25 8.25 0 0 1 18 0 .75.75 0 0 1-.75.75H3.75A.75.75 0 0 1 3 20.25Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "All Clients",
    description: "View and manage clients",
    to: "/clients",
    tone: "green",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-6"
      >
        <path d="M7.5 6.75a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0Z" />
        <path
          fillRule="evenodd"
          d="M2.25 20.25a8.25 8.25 0 0 1 19.5 0 .75.75 0 0 1-.75.75H3a.75.75 0 0 1-.75-.75Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "Bulk SMS",
    description: "Send SMS to multiple candidates",
    to: "/candidates/sms",
    tone: "amber",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-6"
      >
        <path
          fillRule="evenodd"
          d="M4.804 4.113A3.75 3.75 0 0 1 7.5 3h9A3.75 3.75 0 0 1 20.25 6.75v6.75A3.75 3.75 0 0 1 16.5 17.25H10.06l-3.53 2.647A.75.75 0 0 1 5.25 19.3V17.25A3.75 3.75 0 0 1 3 13.5V6.75c0-1.1.474-2.09 1.804-2.637Z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  {
    title: "Bulk Email",
    description: "Send Email to multiple candidates",
    to: "/candidates/email",
    tone: "purple",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-6"
      >
        <path d="M1.5 7.5A3 3 0 0 1 4.5 4.5h15a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-9Z" />
        <path d="M3.2 7.3a.75.75 0 0 1 1.05-.1l7.52 6.03a.75.75 0 0 0 .96 0l7.52-6.03a.75.75 0 1 1 .94 1.16l-7.52 6.03a2.25 2.25 0 0 1-2.84 0L3.3 8.35a.75.75 0 0 1-.1-1.05Z" />
      </svg>
    ),
  },
];

function pickCandidates(payload: any): CandidateMini[] {
  const list =
    payload?.candidate ??
    payload?.candidates ??
    payload?.data?.candidate ??
    payload?.data?.candidates ??
    payload?.data?.items ??
    payload?.items ??
    payload?.data ??
    [];

  if (!Array.isArray(list)) return [];

  return list
    .map((c: any) => ({
      id: Number(c?.id),
      name: c?.name,
      email: c?.email,
      phone: c?.phone,
    }))
    .filter((c: CandidateMini) => Number.isFinite(c.id));
}

function DashboardCandidateNotes() {
  const navigate = useNavigate();

  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const [recent, setRecent] = useState<CandidateMini[]>([]);
  const [results, setResults] = useState<CandidateMini[]>([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [selected, setSelected] = useState<CandidateMini | null>(null);

  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Load a small "recent" list for quick selection.
  useEffect(() => {
    const run = async () => {
      try {
        const payload = await api.get("/candidate", { params: { per_page: 10 } });
        setRecent(pickCandidates(payload));
      } catch {
        setRecent([]);
      }
    };
    run();
  }, []);

  // Debounced search.
  useEffect(() => {
    if (!open) return;

    const t = window.setTimeout(async () => {
      setLoadingCandidates(true);
      setError(null);

      try {
        const q = query.trim();
        const params: Record<string, any> = { per_page: 10 };
        if (q) params.search = q;

        const payload = await api.get("/candidate", { params });
        setResults(pickCandidates(payload));
      } catch (e: any) {
        setResults([]);
        setError(e?.message || "Failed to load candidates");
      } finally {
        setLoadingCandidates(false);
      }
    }, 300);

    return () => window.clearTimeout(t);
  }, [query, open]);

  const list = useMemo(() => {
    const q = query.trim();
    return q ? results : recent;
  }, [query, results, recent]);

  const selectCandidate = (c: CandidateMini) => {
    setSelected(c);
    setQuery(c.name || `Candidate #${c.id}`);
    setOpen(false);
    setMessage(null);
    setError(null);
  };

  const clearSelected = () => {
    setSelected(null);
    setQuery("");
    setMessage(null);
    setError(null);
  };

  const goToCandidate = () => {
    if (!selected?.id) return;
    navigate(`/candidates/view?id=${selected.id}`);
  };

  const saveNote = async () => {
    const text = note.trim();
    if (!selected?.id) {
      setError("Select a candidate first");
      return;
    }
    if (!text) {
      setError("Write a note first");
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await api.post(`/candidate/${selected.id}/notes`, { note: text });
      setNote("");
      setMessage("Saved to candidate profile.");
    } catch (e: any) {
      setError(e?.message || "Failed to save note");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      ref={wrapRef}
      className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Notes
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Add a note directly to a candidate profile.
          </p>
        </div>

        {selected?.id ? (
          <button
            type="button"
            onClick={goToCandidate}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-white/[0.06]"
            title="Open candidate profile"
          >
            View →
          </button>
        ) : null}
      </div>

      <div className="mt-4">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
          Candidate
        </label>

        <div className="mt-1 relative">
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Search by name (or pick from recent)…"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-400 dark:border-gray-700 dark:bg-transparent"
          />

          {selected?.id ? (
            <button
              type="button"
              onClick={clearSelected}
              className="absolute right-2 top-2 rounded-md px-2 py-0.5 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-white/[0.06]"
              title="Clear selection"
            >
              ✕
            </button>
          ) : null}

          {open ? (
            <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
              <div className="max-h-64 overflow-auto">
                {loadingCandidates ? (
                  <div className="p-3">
                    <LoadingSpinner size="md" />
                  </div>
                ) : list.length === 0 ? (
                  <div className="p-3 text-sm text-gray-500">No candidates found.</div>
                ) : (
                  <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                    {list.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => selectCandidate(c)}
                          className="w-full px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-white/[0.06]"
                        >
                          <div className="text-sm font-medium text-gray-900 dark:text-white">
                            {c.name || `Candidate #${c.id}`}
                          </div>
                          <div className="mt-0.5 text-xs text-gray-500">
                            {[c.email, c.phone].filter(Boolean).join(" • ") || `ID: ${c.id}`}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {error ? (
                <div className="border-t border-gray-100 p-3 text-xs text-red-600 dark:border-gray-800">
                  {error}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
          Note
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          placeholder="Write a note…"
          className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-blue-400 dark:border-gray-700 dark:bg-transparent"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="min-h-[18px]">
          {message ? (
            <span className="text-xs text-green-700 dark:text-green-400">
              {message}
            </span>
          ) : null}
          {!message && !error ? (
            <span className="text-xs text-gray-400">
              {selected?.id ? `Saving to candidate ID ${selected.id}` : "Select a candidate to enable saving"}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={saveNote}
          disabled={saving || !note.trim() || !selected?.id}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>

      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
        Tip: After saving, click <span className="font-medium">View →</span> to jump to the candidate profile.
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <PageMeta title="Driver Recruitment NZ" description="Driver Recruitment NZ" />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="grid col-span-12 grid-col-4">
          <div className="col-span-12 space-y-6 xl:col-span-7">
            {/* ✅ Top metrics stay exactly as-is (numbers/logic unchanged) */}
            <EcommerceMetrics />

            {/* ✅ Bottom 4 quick cards with colour */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickCards.map((c) => {
                const tone = toneClasses[c.tone];

                return (
                  <Link
                    key={c.title}
                    to={c.to}
                    className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:shadow-md dark:border-gray-800 dark:bg-white/[0.03]"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone.wrap} ${tone.icon}`}
                      >
                        {c.icon}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                            {c.title}
                          </h3>
                          <span
                            className={`rounded-lg px-3 py-1 text-sm font-medium ${tone.pill}`}
                          >
                            Open →
                          </span>
                        </div>

                        {c.description && (
                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {c.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-6">
              <DashboardCandidateNotes />
            </div>
          </div>
        </div>

        <div className="col-span-12 space-y-4">
          <StatisticsChart />
          <MonthlySalesChart />
        </div>

        {/* Bottom row: existing cards */}
        <div className="col-span-12 xl:col-span-7">
          <div className="flex gap-5">
            <MonthlyTarget />
            <RecentOrders />
          </div>
        </div>

      </div>
    </>
  );
}
