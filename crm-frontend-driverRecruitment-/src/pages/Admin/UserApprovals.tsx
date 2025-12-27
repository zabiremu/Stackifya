// src/pages/Admin/UserApprovals.tsx
import { useEffect, useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import {
  listPendingUsers,
  listApprovedUsers,
  approveUser,
  revokeUser,
  deleteUser,
} from "../../api/me";

type SimpleUser = {
  id: number;
  name: string;
  email: string;
  is_approved?: boolean;
  email_verified_at?: string | null; // <-- NEW
};

function VerifiedBadge({ ok }: { ok: boolean }) {
  return (
    <span
      className={
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs " +
        (ok ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-800")
      }
    >
      {ok ? "Verified" : "Not verified"}
    </span>
  );
}

export default function UserApprovals() {
  const [pending, setPending] = useState<SimpleUser[]>([]);
  const [approved, setApproved] = useState<SimpleUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, a] = await Promise.all([
        listPendingUsers(),
        listApprovedUsers(),
      ]);
      setPending(Array.isArray(p) ? p : []);
      setApproved(Array.isArray(a) ? a : []);
    } catch (e: any) {
      setError(typeof e === "string" ? e : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onApprove = async (u: SimpleUser) => {
    if (!u.email_verified_at) return; // hard-guard on UI
    setBusyId(u.id);
    try {
      await approveUser(u.id);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const onRevoke = async (u: SimpleUser) => {
    setBusyId(u.id);
    try {
      await revokeUser(u.id);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (u: SimpleUser) => {
    if (!confirm(`Delete ${u.email}? This cannot be undone.`)) return;
    setBusyId(u.id);
    try {
      await deleteUser(u.id);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageMeta
        title="Pending Users | Driver Recruitment NZ"
        description="Approve, revoke or delete users."
      />
      <PageBreadcrumb pageTitle="Pending Users" />

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">
          Loading…
        </div>
      ) : (
        <div className="space-y-10">
          {/* Pending */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-base font-semibold">Pending Users</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500">
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Email Verified</th> {/* NEW */}
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((u) => {
                    const isVerified = !!u.email_verified_at;
                    const approveDisabled = busyId === u.id || !isVerified;
                    return (
                      <tr
                        key={u.id}
                        className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                      >
                        <td className="py-3 pr-4">{u.name}</td>
                        <td className="py-3 pr-4">{u.email}</td>
                        <td className="py-3 pr-4">
                          <VerifiedBadge ok={isVerified} />
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => onApprove(u)}
                            disabled={approveDisabled}
                            title={
                              !isVerified
                                ? "User must verify their email before you can approve."
                                : undefined
                            }
                            className={
                              "inline-flex items-center rounded-md px-3 py-1.5 text-white " +
                              (approveDisabled
                                ? "bg-brand-600/60 cursor-not-allowed"
                                : "bg-brand-600 hover:bg-brand-700")
                            }
                          >
                            {busyId === u.id ? "…" : "Approve"}
                          </button>
                          <button
                            onClick={() => onRevoke(u)}
                            disabled={busyId === u.id}
                            className="inline-flex items-center rounded-md border px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
                          >
                            {busyId === u.id ? "…" : "Revoke"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {pending.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-10 text-center text-gray-500"
                      >
                        No pending users 🎉
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Approved */}
          <section className="rounded-2xl border border-gray-200 bg-white p-4 md:p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-4 text-base font-semibold">Approved Users</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-gray-500">
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Email Verified</th> {/* NEW */}
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {approved.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-gray-100 last:border-0 dark:border-gray-800"
                    >
                      <td className="py-3 pr-4">{u.name}</td>
                      <td className="py-3 pr-4">{u.email}</td>
                      <td className="py-3 pr-4">
                        <VerifiedBadge ok={!!u.email_verified_at} />
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          onClick={() => onRevoke(u)}
                          disabled={busyId === u.id}
                          className="inline-flex items-center rounded-md border px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-60"
                        >
                          {busyId === u.id ? "…" : "Revoke"}
                        </button>
                        <button
                          onClick={() => onDelete(u)}
                          disabled={busyId === u.id}
                          className="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {busyId === u.id ? "…" : "Delete"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {approved.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-10 text-center text-gray-500"
                      >
                        No approved users yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
