import { useEffect, useState } from "react";
import { getJobStats, type JobStats } from "../../api/jobs";
import { getClientStats, type ClientStats } from "../../api/clients";
import { getCandidateStats, type CandidateStats } from "../../api/candidates";

export default function EcommerceMetrics() {
  const [jobs, setJobs] = useState<JobStats | null>(null);
  const [clients, setClients] = useState<ClientStats | null>(null);
  const [cands, setCands] = useState<CandidateStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    (async () => {
      const [jobsRes, clientsRes, candRes] = await Promise.allSettled([
        getJobStats(30), // active = published, new = draft
        getClientStats(), // currentlySupplying
        getCandidateStats(), // rostered
      ]);

      if (!alive) return;

      setJobs(
        jobsRes.status === "fulfilled"
          ? jobsRes.value
          : { active: 0, new: 0, pending: 0, total: 0 }
      );

      setClients(
        clientsRes.status === "fulfilled"
          ? clientsRes.value
          : { currentlySupplying: 0, total: 0 }
      );

      setCands(
        candRes.status === "fulfilled" ? candRes.value : { rostered: 0, total: 0 }
      );

      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, []);

  const active = jobs?.active ?? 0; // published
  const newly = jobs?.new ?? 0; // draft
  const supp = clients?.currentlySupplying ?? 0; // clients currently_supplying
  const roster = cands?.rostered ?? 0; // candidates include_in_roster = 'yes'

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {/* Active Jobs */}
      <div className="rounded-2xl border border-gray-200 bg-[#3eb39f] p-5 dark:border-gray-800 md:p-6">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-gray-900">
            {/* briefcase */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-6"
            >
              <path d="M10.5 3a1.5 1.5 0 0 0-1.5 1.5V6H6.75A2.25 2.25 0 0 0 4.5 8.25v9A2.25 2.25 0 0 0 6.75 19.5h10.5A2.25 2.25 0 0 0 19.5 17.25v-9A2.25 2.25 0 0 0 17.25 6H15V4.5A1.5 1.5 0 0 0 13.5 3h-3ZM13.5 6V4.5h-3V6h3Z" />
            </svg>
          </div>
        </div>

        <div className="mt-5">
          <span className="text-xl font-bold text-white">Active Jobs</span>
          <h4 className="mt-2 font-bold text-white text-title-md">
            {loading ? "…" : active.toLocaleString()}
          </h4>
        </div>
      </div>

      {/* New Jobs */}
      <div className="rounded-2xl border border-gray-200 bg-[#2995d9] p-5 dark:border-gray-800 md:p-6">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-gray-900">
            {/* plus / add */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-6"
            >
              <path
                fillRule="evenodd"
                d="M12 2.25a.75.75 0 0 1 .75.75v8.25H21a.75.75 0 0 1 0 1.5h-8.25V21a.75.75 0 0 1-1.5 0v-8.25H3a.75.75 0 0 1 0-1.5h8.25V3a.75.75 0 0 1 .75-.75Z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>

        <div className="mt-5">
          <span className="text-xl font-bold text-white">New Jobs</span>
          <h4 className="mt-2 font-bold text-white text-title-md">
            {loading ? "…" : newly.toLocaleString()}
          </h4>
        </div>
      </div>

      {/* Active Clients (status = currently_supplying) */}
      <div className="rounded-2xl border border-gray-200 bg-[#eb885e] p-5 dark:border-gray-800 md:p-6">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-gray-900">
            {/* building */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-6"
            >
              <path d="M3 21.75a.75.75 0 0 1-.75-.75V4.5A2.25 2.25 0 0 1 4.5 2.25h9A2.25 2.25 0 0 1 15.75 4.5v17.25a.75.75 0 0 1-1.5 0V4.5a.75.75 0 0 0-.75-.75h-9a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75Z" />
              <path d="M6 7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 0 1.5h-3A.75.75 0 0 1 6 7.5ZM6 10.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 0 1.5h-3A.75.75 0 0 1 6 10.5ZM6 13.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 0 1.5h-3A.75.75 0 0 1 6 13.5Z" />
              <path d="M18 9.75A2.25 2.25 0 0 1 20.25 12v9a.75.75 0 0 1-1.5 0v-9a.75.75 0 0 0-.75-.75h-1.5a.75.75 0 0 1 0-1.5H18Z" />
            </svg>
          </div>
        </div>

        <div className="mt-5">
          <span className="text-xl font-bold text-white">Active Clients</span>
          <h4 className="mt-2 font-bold text-white text-title-md">
            {loading ? "…" : supp.toLocaleString()}
          </h4>
          <p className="mt-1 text-white/80 text-xs">Currently supplying</p>
        </div>
      </div>

      {/* Candidates in Roster (include_in_roster = 'yes') */}
      <div className="rounded-2xl border border-gray-200 bg-[#aa51d6] p-5 dark:border-gray-800 md:p-6">
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 text-gray-900">
            {/* users */}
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
          </div>
        </div>

        <div className="mt-5">
          <span className="text-xl font-bold text-white">Candidates</span>
          <h4 className="mt-2 font-bold text-white text-title-md">
            {loading ? "…" : roster.toLocaleString()}
          </h4>
          <p className="mt-1 text-white/80 text-xs">in roster</p>
        </div>
      </div>
    </div>
  );
}
