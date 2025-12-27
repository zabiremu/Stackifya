// src/api/clients.ts
import api from "./apiService";
import type { AxiosRequestConfig } from "axios";
import { Client } from "../types/ClientInterface";

export type ClientStatsRaw = {
  currently_supplying: number;
  total_clients: number;
};

export type ClientStats = {
  currentlySupplying: number;
  total: number;
};

// make api.get return data (not AxiosResponse)
const get = <T>(url: string, config?: AxiosRequestConfig) =>
  api.get<T, T>(url, config);

export async function getClientStats(): Promise<ClientStats> {
  const res = await get<ClientStatsRaw | { data: ClientStatsRaw }>(
    "/client/stats"
  );

  const raw =
    (res as any)?.data && typeof (res as any).data === "object"
      ? ((res as any).data as ClientStatsRaw)
      : (res as ClientStatsRaw);

  return {
    currentlySupplying: raw.currently_supplying ?? 0,
    total: raw.total_clients ?? 0,
  };
}

/**
 * Get all clients for calendar events
 */
export async function getClients(): Promise<Client[]> {
  try {
    const res = await api.get<any>(`/client`);
    
    // Backend returns: { data: { clients: [...], next_cursor, prev_cursor, ... } }
    // or sometimes: { clients: [...], next_cursor, prev_cursor, ... }
    
    // Handle nested data structure
    if (res?.data?.clients && Array.isArray(res.data.clients)) {
      return res.data.clients;
    }
    
    // Handle direct data structure
    if ((res as any)?.clients && Array.isArray((res as any).clients)) {
      return (res as any).clients;
    }
    
    // Handle if data is array directly
    if (res?.data && Array.isArray(res.data)) {
      return res.data;
    }
    
    // Handle if response is array directly
    if (Array.isArray(res)) {
      return res;
    }
    
    console.warn('Unexpected clients response format:', res);
    return [];
  } catch (error) {
    console.error('Failed to fetch clients:', error);
    return [];
  }
}
