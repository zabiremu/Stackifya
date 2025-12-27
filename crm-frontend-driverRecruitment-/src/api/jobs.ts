// src/api/jobs.ts
import api from "./apiService";
import type { AxiosRequestConfig } from "axios";

export type RawJobStats = {
  active_jobs: number;
  new_jobs: number;
  pending_jobs: number;
  total_jobs: number;
  closed_jobs?: number;
  archived_jobs?: number;
};

export type JobStats = {
  active: number;
  new: number;
  pending: number;
  total: number;
  closed?: number;
  archived?: number;
};

/** Small helper so return type matches your interceptor (data only) */
const get = <T>(url: string, config?: AxiosRequestConfig) =>
  api.get<T, T>(url, config);

/**
 * GET /api/job-post/stats?days=30
 * Works with either:
 *   { data: { active_jobs, ... }, message, ... }  (Laravel success wrapper)
 * or just:
 *   { active_jobs, ... }                           (raw)
 */
export async function getJobStats(days = 30): Promise<JobStats> {
  const res = await get<RawJobStats | { data: RawJobStats }>(
    `/job-post/stats`,
    { params: { days } }
  );

  const raw: RawJobStats =
    (res as any)?.data && typeof (res as any).data === "object"
      ? (res as { data: RawJobStats }).data
      : (res as RawJobStats);

  return {
    active: raw.active_jobs ?? 0,
    new: raw.new_jobs ?? 0,
    pending: raw.pending_jobs ?? 0,
    total: raw.total_jobs ?? 0,
    closed: raw.closed_jobs,
    archived: raw.archived_jobs,
  };
}
