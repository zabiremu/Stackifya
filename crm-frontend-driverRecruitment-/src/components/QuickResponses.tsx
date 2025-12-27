import { useEffect, useMemo, useRef, useState } from "react";
import quickResponsesApi, { type QuickResponseItem } from "../api/quickResponses";

type Kind = "sms" | "email";

function personalize(text: string, names?: string[]) {
  const list = (names || []).filter(Boolean);
  const single = list.length === 1 ? String(list[0]) : "there";
  const first = single.split(" ")[0];
  return text.replace(/\{(username|name|first_name)\}/gi, first);
}

export function QuickResponses({
  kind,
  onApply,
  recipientNames,
  buttonClassName,
}: {
  kind: Kind;
  onApply: (p: { subject?: string; message: string }) => void;
  recipientNames?: string[];
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<QuickResponseItem[]>([]);
  const [creating, setCreating] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!panelRef.current) return;
      if (!panelRef.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    let ignore = false;
    if (open) {
      setLoading(true);
      quickResponsesApi
        .list(kind)
        .then((res: any) => {
          const data = res?.data ?? res;
          const list = (data?.items ?? []) as QuickResponseItem[];
          if (!ignore) setItems(list);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!ignore) setLoading(false);
        });
    }
    return () => {
      ignore = true;
    };
  }, [kind, open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => (i.message + " " + (i.subject ?? "")).toLowerCase().includes(q));
  }, [items, query]);

  function apply(i: QuickResponseItem) {
    const payload = {
      subject: i.subject ? personalize(i.subject, recipientNames) : undefined,
      message: personalize(i.message, recipientNames),
    } as { subject?: string; message: string };
    onApply(payload);
    setOpen(false);
  }

  function labelFor(i: QuickResponseItem) {
    const s = i.message.replace(/\s+/g, " ").trim();
    return s.length > 50 ? s.slice(0, 50) + "…" : s;
  }

  function saveNew() {
    const mm = message.trim();
    if (!mm) return;
    setSaving(true);
    quickResponsesApi
      .create({ type: kind, subject: kind === "email" ? subject.trim() || undefined : undefined, message: mm })
      .then(() => {
        setCreating(false);
        setSubject("");
        setMessage("");
        return quickResponsesApi.list(kind);
      })
      .then((res: any) => {
        const data = res?.data ?? res;
        setItems((data?.items ?? []) as QuickResponseItem[]);
      })
      .catch(() => {
        setCreating(false);
      })
      .finally(() => {
        setSaving(false);
      });
  }

  return (
    <div className="relative inline-block">
      <button
        className={buttonClassName || "rounded-xl border px-3 py-2"}
        onClick={() => setOpen((o) => !o)}
      >
        Use a quick response
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-center z-[999999999999] items-center px-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-3xl max-h-[90vh] sm:max-h-[95vh] flex flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl" ref={panelRef}>
            <div className="bg-gradient-to-r rounded-3xl from-indigo-600 via-violet-600 to-fuchsia-600 px-5 sm:px-6 py-4 text-white flex justify-between">
              <div>
                <div className="text-base sm:text-lg font-semibold">Quick Responses</div>
                <div className="text-[11px] sm:text-xs text-white/80">{kind === "email" ? "Email Templates" : "SMS Templates"}</div>
              </div>
              <button className="rounded-2xl  px-4 py-3" onClick={() => setOpen(false)}>X</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {!creating ? (
                <>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-3">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search templates by subject or message"
                      className="w-full sm:flex-1 rounded-2xl border border-slate-200 px-4 py-3"
                    />
                    {/* <button className="rounded-2xl border px-4 py-3 w-full sm:w-auto" onClick={() => setOpen(false)}>Close</button> */}
                  </div>
                  <div className="max-h-[calc(100vh-240px)] sm:max-h-[520px] overflow-y-auto">
                    {loading ? (
                      <div className="flex items-center gap-2 px-2 py-3 text-slate-600">
                        <span className="h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm">Loading quick responses…</span>
                      </div>
                    ) : filtered.length === 0 ? (
                      <div className="text-slate-500 text-sm px-2 py-3">No quick responses</div>
                    ) : (
                      filtered.map((i) => (
                        <button key={i.id} className="group w-full text-left flex items-start gap-3 px-3 py-3 rounded-xl hover:bg-slate-50" onClick={() => apply(i)}>
                          <div className="flex-1">
                            {i.subject && <div className="font-medium text-slate-900">{i.subject}</div>}
                            <div className="text-slate-600 text-sm">{labelFor(i)}</div>
                          </div>
                          <span className="opacity-0 group-hover:opacity-100 text-indigo-600 text-sm">Apply</span>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 mt-4">
                    <button className="rounded-2xl border border-indigo-600 bg-indigo-600 text-white px-4 py-3 w-full sm:w-auto" onClick={() => setCreating(true)}>Create new</button>
                    <div className="text-slate-500 text-xs text-center sm:text-right">{items.length} templates</div>
                  </div>
                </>
              ) : (
                <>
                  {kind === "email" && (
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 mb-2"
                    />
                  )}
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={kind === "sms" ? "Enter your Quick Response" : "Enter your Quick Response"}
                    className="w-full min-h-[320px] sm:min-h-[280px] rounded-2xl border border-slate-200 px-4 py-3"
                  />
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-4">
                    <button className="rounded-2xl border border-indigo-600 bg-indigo-600 text-white px-4 py-3 disabled:opacity-70" onClick={saveNew} disabled={saving}>
                      {saving ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Saving…</span>
                        </span>
                      ) : (
                        "Save"
                      )}
                    </button>
                    <button className="rounded-2xl border px-4 py-3" onClick={() => setCreating(false)}>Cancel</button>
                    <div className="flex-1" />
                    {/* <button className="rounded-2xl border px-4 py-3" onClick={() => setOpen(false)}>X</button> */}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuickResponses;