import React, { useState } from "react";
import Cookies from "js-cookie";
import PageMeta from "../../components/common/PageMeta";
import { useMe } from "../../hooks/useMe";
import api from "../../api/apiService";

type Props = { children: React.ReactNode };

export default function ApprovalGate({ children }: Props) {
  const { me, loading, refresh } = useMe() as {
    me: { name?: string; email?: string; is_approved?: boolean } | null;
    loading: boolean;
    refresh?: () => Promise<any>;
  };
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center text-gray-500">
        Loading…
      </div>
    );
  }

  if (!me) {
    return (
      <div className="grid min-h-screen place-items-center text-gray-500">
        Please sign in.
      </div>
    );
  }

  // Not approved → show nice holding screen with header + actions
  if (!me.is_approved) {
    const doLogout = async () => {
      try {
        await api.post("/authentication/logout");
      } catch {}
      Cookies.remove("token");
      Cookies.remove("user");
      window.location.href = "/signin";
    };

    const checkAgain = async () => {
      setBusy(true);
      try {
        if (typeof refresh === "function") {
          await refresh();
        } else {
          // Fallback if your hook doesn't expose refresh()
          window.location.reload();
        }
      } finally {
        setBusy(false);
      }
    };

    return (
      <>
        <PageMeta
          title="Account pending approval | Driver Recruitment NZ"
          description="Email verified. Waiting for admin approval."
        />

        {/* Lightweight top bar */}
        <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b border-gray-200 dark:bg-gray-900/70 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/images/logos/logo-drive-1-e1720327665739.webp"
                alt="Drive Recruitment"
                className="h-8"
              />
              <span className="hidden sm:block font-semibold">
                Drive Recruitment CRM
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              {me?.email && (
                <span className="hidden sm:block text-gray-500">
                  {me.email}
                </span>
              )}
              <button
                onClick={doLogout}
                className="rounded-md border px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Log out
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-3xl mx-auto px-4">
          <div className="mt-16 rounded-2xl border border-gray-200 bg-white p-6 md:p-8 dark:bg-gray-900 dark:border-gray-800">
            <h1 className="text-lg font-semibold">Account pending approval</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Hi{me?.name ? ` ${me.name}` : ""}, your email is verified, but an
              administrator must approve your account before you can access the
              dashboard.
            </p>

            <ul className="mt-4 text-sm list-disc pl-5 space-y-1 text-gray-600 dark:text-gray-400">
              <li>We’ll email you once your account is approved.</li>
              <li>
                Need this urgently? Contact{" "}
                <a
                  className="text-brand-600 hover:underline"
                  href="mailto:support@driverecruitment.co.nz"
                >
                  support@driverecruitment.co.nz
                </a>
                .
              </li>
            </ul>

            <div className="mt-6 flex gap-3">
              <button
                onClick={checkAgain}
                disabled={busy}
                className="inline-flex items-center rounded-md bg-brand-600 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {busy ? "Checking…" : "Refresh status"}
              </button>
              <button
                onClick={doLogout}
                className="inline-flex items-center rounded-md border px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Log out
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Approved → render the protected app
  return <>{children}</>;
}
