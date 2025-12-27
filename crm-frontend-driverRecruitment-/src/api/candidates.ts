// src/api/candidates.ts
import api from "./apiService";
import { Candidate } from "../types/CandidateInterface";

export type CandidateStatsRaw = {
  rostered: number; // include_in_roster = 'yes'
  total_candidates: number;
};

export type CandidateStats = {
  rostered: number;
  total: number;
};

export async function getCandidateStats(): Promise<CandidateStats> {
  const res = await api.get<CandidateStatsRaw | { data: CandidateStatsRaw }>(
    `/candidate/stats`
  );

  // Your axios interceptor returns response.data already,
  // but some endpoints wrap in { data: ... } via successResponse.
  const raw: CandidateStatsRaw =
    (res as any)?.data && typeof (res as any).data === "object"
      ? ((res as any).data as CandidateStatsRaw)
      : (res as unknown as CandidateStatsRaw); // <-- key cast to satisfy TS

  return {
    rostered: raw.rostered ?? 0,
    total: raw.total_candidates ?? 0,
  };
}

/**
 * Get all candidates for calendar events
 */
export async function getCandidates(): Promise<Candidate[]> {
  try {
    const res = await api.get<any>(`/candidate`);
    
    // Backend returns: { data: { candidate: [...], next_cursor, prev_cursor, ... } }
    // or sometimes: { candidate: [...], next_cursor, prev_cursor, ... }
    
    // Handle nested data structure
    if (res?.data?.candidate && Array.isArray(res.data.candidate)) {
      return res.data.candidate;
    }
    
    // Handle direct data structure
    if ((res as any)?.candidate && Array.isArray((res as any).candidate)) {
      return (res as any).candidate;
    }
    
    // Handle if data is array directly
    if (res?.data && Array.isArray(res.data)) {
      return res.data;
    }
    
    // Handle if response is array directly
    if (Array.isArray(res)) {
      return res;
    }
    
    console.warn('Unexpected candidates response format:', res);
    return [];
  } catch (error) {
    console.error('Failed to fetch candidates:', error);
    return [];
  }
}
