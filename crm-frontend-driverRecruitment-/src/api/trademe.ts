// src/api/trademe.ts
import api from "./apiService";

export type TradeMeStatus = {
  connected: boolean;
  account?: string | null;
  sandbox: boolean;
  connect_url: string; // BE may also return a prebuilt URL
};

export type TradeMePublishPayload = {
  draft?: 0 | 1;
  dry_run?: 0 | 1;
  category_id?: number;
  district_id?: number;
  company_name?: string;
  pay_type?: "Salary" | "Hourly";
  pay_min?: number;
  pay_max?: number;
  employment_type?: string;
  employment_duration?: string;
  contact_name?: string;
  contact_email?: string;
  application_url?: string;
  reference_id?: string;
};

export type ConnectUrlResponse = { connect_url: string };

/** GET /api/integrations/trademe/status */
export async function getTradeMeStatus(): Promise<TradeMeStatus> {
  return api.get<TradeMeStatus, TradeMeStatus>("/integrations/trademe/status");
}

/** Preferred (uses Axios with your Bearer token)
 *  POST /api/integrations/trademe/connect-url
 */
export async function getTradeMeConnectUrl(): Promise<ConnectUrlResponse> {
  return api.post<ConnectUrlResponse, ConnectUrlResponse>(
    "/integrations/trademe/connect-url",
    {}
  );
}

/** Optional: debug helper for manual testing in DevTools without Axios.
 *  Calls the same endpoint with GET and returns JSON.
 *  Only use this if you changed the route to accept GET as well.
 */
export async function getTradeMeConnectUrlGET(): Promise<ConnectUrlResponse> {
  const res = await fetch(
    `${import.meta.env.VITE_BACKEND_URL?.replace(
      /\/+$/,
      ""
    )}/api/integrations/trademe/connect-url`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include", // works if you're using Sanctum cookies
    }
  );
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

/** POST /api/integrations/trademe/jobs/:id/publish */
export async function publishToTradeMe(
  jobId: number,
  payload: TradeMePublishPayload
) {
  return api.post<any, any>(
    `/integrations/trademe/jobs/${jobId}/publish`,
    payload
  );
}
