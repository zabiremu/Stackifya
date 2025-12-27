import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "react-feather";
import { Organizer } from "../../types/calendar";
import Button from "../ui/button/Button";
import LoadingSpinner from "../ui/loader/spinner";
import api from "../../api/apiService";

type TabType = "candidates" | "clients";

const PAGE_SIZE = 200;

export default function OrganizerSelectorServerPagination({
  selectedOrganizers,
  onSelectionChange,
  notesValue,
  onNotesChange,
}: {
  selectedOrganizers: Organizer[];
  onSelectionChange: (organizers: Organizer[]) => void;
  notesValue?: string;
  onNotesChange?: (v: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<TabType>("candidates");
  const [searchValue, setSearchValue] = useState("");

  const [items, setItems] = useState<Organizer[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [prevCursor, setPrevCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const [error, setError] = useState<string>("");

  const [candidatePage, setCandidatePage] = useState(1);
  const [clientPage, setClientPage] = useState(1);
  const [candidatePages, setCandidatePages] = useState<Array<{ page: number; cursor: string | null }>>([{ page: 1, cursor: null }]);
  const [clientPages, setClientPages] = useState<Array<{ page: number; cursor: string | null }>>([{ page: 1, cursor: null }]);
  const [localNotes, setLocalNotes] = useState("");

  const isSelected = (o: Organizer) => selectedOrganizers.some((x) => x.id === o.id);

  const toggleOrganizer = (organizer: Organizer) => {
    if (isSelected(organizer)) {
      onSelectionChange(selectedOrganizers.filter((o) => o.id !== organizer.id));
    } else {
      onSelectionChange([...selectedOrganizers, organizer]);
    }
  };

  const getInitials = (name: string) => {
    const parts = String(name || "").trim().split(" ").filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return String(name || "").substring(0, 2).toUpperCase();
  };

  const getAvatarColor = (type?: string) => {
    if (type === "candidate") return "bg-blue-600";
    if (type === "client") return "bg-green-600";
    return "bg-[#ff9a17]";
  };

  async function apiFetch(cursor?: { next?: string; prev?: string }) {
    setStatus("loading");
    setError("");

    try {
      const params: Record<string, any> = { per_page: PAGE_SIZE };
      if (searchValue.trim()) params.search = searchValue.trim();

      // Use Laravel cursor param by default
      if (cursor?.next) {
        params.cursor = cursor.next;
        params.next_cursor = cursor.next; // support endpoints expecting next_cursor
      } else if (cursor?.prev) {
        params.cursor = cursor.prev;
        params.prev_cursor = cursor.prev; // support endpoints expecting prev_cursor
      }

      const endpoint = activeTab === "candidates" ? "/candidate" : "/client";

      const resp = await api.get(endpoint, {
        params,
        headers: { "X-Requested-With": "XMLHttpRequest", Accept: "application/json" },
      });

      const payload = resp as any; // axios interceptor returns response.data
      const dataBlock = payload?.data ?? payload;

      console.log(dataBlock,'dataBlock');
      const rawList =
        activeTab === "candidates"
          ? (dataBlock.candidate ?? [])
          : (dataBlock.clients ?? []);

      const mapped: Organizer[] = rawList.map((row: any) => {
        if (activeTab === "candidates") {
          return {
            id: `candidate-${row.id}`,
            name: row.name || "Unknown",
            email: row.email || undefined,
            phone: row.phone || undefined,
            type: "candidate" as const,
            notes: row.notes || undefined,
          };
        }
        return {
          id: `client-${row.id}`,
          name: row.company_name || row.name || "Unknown",
          email: row.primary_contact_email || row.email || undefined,
          phone: row.primary_contact_phone || row.phone || undefined,
          type: "client" as const,
          notes: row.notes || undefined,
        };
      });

      setItems(mapped);
      setNextCursor(dataBlock?.next_cursor ?? null);
      setPrevCursor(dataBlock?.prev_cursor ?? null);
      setHasMore(!!dataBlock?.has_more);
      
      if (activeTab === "candidates") setCandidateTotal(Number(dataBlock?.total ?? candidateTotal));
      else setClientTotal(Number(dataBlock?.total ?? clientTotal));
      if (activeTab === "candidates") setCandidatesTotal(Number(dataBlock?.total));
      else setClientsTotal(Number(dataBlock?.total));
      setStatus("idle");
      return { next: dataBlock?.next_cursor ?? null, prev: dataBlock?.prev_cursor ?? null };
    } catch (e: any) {
      const msg = typeof e === "string" ? e : (e?.message || "Failed to load");
      setStatus("failed");
      setError(msg);
      return { next: null, prev: null };
    }
  }

  // ✅ fetch first page when tab changes or search changes (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      apiFetch();
      if (activeTab === "candidates") {
        setCandidatePage(1);
        setCandidatePages([{ page: 1, cursor: null }]);
      } else {
        setClientPage(1);
        setClientPages([{ page: 1, cursor: null }]);
      }
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, searchValue]);
 
  useEffect(() => {
    let cancelled = false;
    async function fetchTotals() {
      try {
        const headers = { "X-Requested-With": "XMLHttpRequest", Accept: "application/json" };
        const [cResp, clResp] = await Promise.all([
          api.get("/candidate", { params: { per_page: 1 }, headers }),
          api.get("/client", { params: { per_page: 1 }, headers }),
        ]);
        const cData = (cResp as any)?.data ?? cResp;
        const clData = (clResp as any)?.data ?? clResp;
        if (!cancelled) {
          setCandidateTotal(Number(cData?.total ?? 0));
          setClientTotal(Number(clData?.total ?? 0));
        }
      } catch {
        // ignore
      }
    }
    fetchTotals();
    return () => { cancelled = true; };
  }, []);

  const canPrev = !!prevCursor;
  const canNext = !!nextCursor;

  const currentPage = activeTab === "candidates" ? candidatePage : clientPage;
  const pageList = activeTab === "candidates" ? candidatePages : clientPages;
  const [candidateTotal, setCandidateTotal] = useState(0);
  const [clientTotal, setClientTotal] = useState(0);
  const [candidatesTotal, setCandidatesTotal] = useState(0);
  const [clientsTotal, setClientsTotal] = useState(0);

  async function goNext() {
    if (!nextCursor || status === "loading") return;
    const { next } = await apiFetch({ next: nextCursor || undefined });
    if (activeTab === "candidates") {
      const target = candidatePage + 1;
      setCandidatePage(target);
      setCandidatePages((prev) => {
        const exists = prev.find((p) => p.page === target);
        const updated = exists ? prev : [...prev, { page: target, cursor: nextCursor }];
        const nextEntry = next ? { page: target + 1, cursor: next } : null;
        return nextEntry ? [...updated.filter((p) => p.page !== target + 1), nextEntry] : updated;
      });
    } else {
      const target = clientPage + 1;
      setClientPage(target);
      setClientPages((prev) => {
        const exists = prev.find((p) => p.page === target);
        const updated = exists ? prev : [...prev, { page: target, cursor: nextCursor }];
        const nextEntry = next ? { page: target + 1, cursor: next } : null;
        return nextEntry ? [...updated.filter((p) => p.page !== target + 1), nextEntry] : updated;
      });
    }
  }

  async function goPrev() {
    if (!prevCursor || status === "loading") return;
    await apiFetch({ prev: prevCursor || undefined });
    if (activeTab === "candidates") {
      const target = Math.max(1, candidatePage - 1);
      setCandidatePage(target);
      setCandidatePages((prev) => {
        const exists = prev.find((p) => p.page === target);
        return exists ? prev : [{ page: 1, cursor: null }, ...prev];
      });
    } else {
      const target = Math.max(1, clientPage - 1);
      setClientPage(target);
      setClientPages((prev) => {
        const exists = prev.find((p) => p.page === target);
        return exists ? prev : [{ page: 1, cursor: null }, ...prev];
      });
    }
  }

  async function goToPage(n: number) {
    if (status === "loading") return;
    if (n <= 1) {
      await apiFetch();
      if (activeTab === "candidates") {
        setCandidatePage(1);
      } else {
        setClientPage(1);
      }
      return;
    }
    const arr = pageList.slice().sort((a, b) => a.page - b.page);
    const knownMax = arr.length;
    if (n <= knownMax) {
      const token = arr[n - 1]?.cursor || null;
      if (!token) return;
      const { next } = await apiFetch({ next: token });
      if (activeTab === "candidates") {
        setCandidatePage(n);
        setCandidatePages((prev) => {
          const nextEntry = next ? { page: n + 1, cursor: next } : null;
          const filtered = prev.filter((p) => p.page !== n + 1);
          return nextEntry ? [...filtered, nextEntry] : filtered;
        });
      } else {
        setClientPage(n);
        setClientPages((prev) => {
          const nextEntry = next ? { page: n + 1, cursor: next } : null;
          const filtered = prev.filter((p) => p.page !== n + 1);
          return nextEntry ? [...filtered, nextEntry] : filtered;
        });
      }
    } else {
      let lastPage = knownMax;
      let nextTok = arr[knownMax - 1]?.cursor || nextCursor;
      while (lastPage < n && nextTok) {
        const r = await apiFetch({ next: nextTok });
        lastPage += 1;
        nextTok = r.next || null;
        if (activeTab === "candidates") {
          setCandidatePages((prev) => [...prev, { page: lastPage, cursor: (prev.find(p => p.page === lastPage)?.cursor) ?? (prevCursor || nextCursor) }]);
        } else {
          setClientPages((prev) => [...prev, { page: lastPage, cursor: (prev.find(p => p.page === lastPage)?.cursor) ?? (prevCursor || nextCursor) }]);
        }
      }
      if (lastPage === n) {
        if (activeTab === "candidates") setCandidatePage(n);
        else setClientPage(n);
      }
    }
  }
 
  async function goFirst() {
    if (status === "loading") return;
    await goToPage(1);
  }
 
  async function goLast() {
    if (status === "loading") return;
    let localNext = nextCursor;
    let localPage = currentPage;
    while (localNext) {
      const { next } = await apiFetch({ next: localNext });
      localPage += 1;
      if (activeTab === "candidates") {
        setCandidatePage(localPage);
        setCandidatePages((prev) => {
          const exists = prev.find((p) => p.page === localPage);
          const updated = exists ? prev : [...prev, { page: localPage, cursor: localNext }];
          const nextEntry = next ? { page: localPage + 1, cursor: next } : null;
          return nextEntry ? [...updated.filter((p) => p.page !== localPage + 1), nextEntry] : updated;
        });
      } else {
        setClientPage(localPage);
        setClientPages((prev) => {
          const exists = prev.find((p) => p.page === localPage);
          const updated = exists ? prev : [...prev, { page: localPage, cursor: localNext }];
          const nextEntry = next ? { page: localPage + 1, cursor: next } : null;
          return nextEntry ? [...updated.filter((p) => p.page !== localPage + 1), nextEntry] : updated;
        });
      }
      localNext = next;
    }
  }

  return (
    <div className="space-y-3">
      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-lg dark:bg-gray-800">
        <button
          type="button"
          onClick={() => setActiveTab("candidates")}
          className={`flex-1 px-3 py-2 rounded-md text-sm font-medium ${activeTab === "candidates"
            ? "bg-white text-blue-700 shadow-sm dark:bg-gray-900 dark:text-blue-400"
            : "text-gray-600 dark:text-gray-400"
            }`}
        >
          Candidates
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("clients")}
          className={`flex-1 px-3 py-2 rounded-md text-sm font-medium ${activeTab === "clients"
            ? "bg-white text-green-700 shadow-sm dark:bg-gray-900 dark:text-green-400"
            : "text-gray-600 dark:text-gray-400"
            }`}
        >
          Clients
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={`Search ${activeTab}...`}
          className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-4 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
      </div>

      {/* Loading / Error */}
      {status === "loading" && items.length === 0 && (
        <div className="flex justify-center py-6">
          <LoadingSpinner size="lg" />
        </div>
      )}
      {status === "failed" && (
        <div className="text-red-600 p-4 text-center bg-red-50 rounded-lg dark:bg-red-900/10">
          {error}
        </div>
      )}

      {/* List */}
      {status !== "failed" && (
        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
          {items.length === 0 && status !== "loading" ? (
            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400">No {activeTab} found</p>
            </div>
          ) : (
            items.map((organizer) => {
              const selected = isSelected(organizer);
              return (
                <label
                  key={organizer.id}
                  className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-all ${selected
                    ? organizer.type === "candidate"
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/10"
                      : "border-green-600 bg-green-50 dark:bg-green-900/10"
                    : "border-gray-200 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => toggleOrganizer(organizer)}
                    className="h-4 w-4"
                  />
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(
                      organizer.type
                    )}`}
                  >
                    {getInitials(organizer.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate dark:text-white">{organizer.name}</p>
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-blue-100  dark:bg-blue-900/30  text-white ${getAvatarColor(
                        organizer.type
                      )}`}>{organizer.type === "candidate" ? "candidate" : "client"}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center gap-1 truncate"><svg className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                      </svg>  {organizer.email || "N/A"}</span>
                      <span className="flex items-center gap-1 truncate"><svg className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                      </svg>  {organizer.phone || "N/A"}</span></div>
                    {organizer.notes && (
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400 truncate">
                        {organizer.notes}
                      </div>
                    )}
                  </div>
                </label>
              );
            })
          )}
        </div>
      )}

      {/* Server-side Pagination controls */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={status === "loading" || currentPage === 1}
            onClick={goFirst}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> First
          </Button>
          <Button
            variant="outline"
            disabled={!canPrev || status === "loading"}
            onClick={goPrev}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </Button>
        </div>
 
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {pageList
              .sort((a, b) => a.page - b.page)
              .slice(0, 7)
              .map(({ page }) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  className={`px-2.5 py-1 rounded-md text-sm ${
                    page === currentPage
                      ? "bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white"
                      : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700"
                  }`}
                  disabled={status === "loading"}
                >
                  {page}
                </button>
              ))}
          </div>
          
        </div>
 
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={!canNext || status === "loading"}
            onClick={goNext}
            className="flex items-center gap-2"
          >
            Next <ChevronRight className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            disabled={status === "loading" || !hasMore}
            onClick={goLast}
            className="flex items-center gap-2"
          >
            Last <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex justify-between gap-2 ">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          per page: {PAGE_SIZE}
        </p>
        <div className="text-center">
          <span className="text-xs text-gray-600 dark:text-gray-300">
              candidates {candidatesTotal} • clients {clientsTotal}
          </span>
        </div>
      </div>
      
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-400">
          Notes
        </label>
        <textarea
          rows={3}
          value={notesValue ?? localNotes}
          onChange={(e) => (onNotesChange ? onNotesChange(e.target.value) : setLocalNotes(e.target.value))}
          placeholder="Add notes..."
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 shadow-theme-xs focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
        />
      </div>
      
      {/* Optional: has_more flag */}
      
    </div>
  );
}
