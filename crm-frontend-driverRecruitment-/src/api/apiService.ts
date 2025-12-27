// src/api/apiService.ts
import axios from "axios";
import Cookies from "js-cookie";
import type { AxiosRequestHeaders } from "axios";

const RAW = import.meta.env.VITE_BACKEND_URL || "";
const BACKEND_URL = RAW.replace(/\/+$/, ""); // strip trailing slash

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`, // keep /api here
  withCredentials: true, // harmless for Bearer; required if you ever use Sanctum cookies
  headers: {
    Accept: "application/json",
  },
});

// --- helpers ---
const getToken = () =>
  Cookies.get("token") ||
  localStorage.getItem("token") ||
  localStorage.getItem("authToken");

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const raw = getToken();
    if (raw) {
      const value = raw.startsWith("Bearer ") ? raw : `Bearer ${raw}`;
      const headers = (config.headers ?? {}) as AxiosRequestHeaders;
      headers.Authorization = value;
      config.headers = headers;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
// api.interceptors.response.use(
//   (response) => response.data,
//   (error) => {
//     const status = error?.response?.status;
//     const msg = error?.response?.data?.message || error.message;

//     if (status === 401) {
//       // optional: only auto-logout in production
//       Cookies.remove("token");
//       Cookies.remove("user");
//       // window.location.href = '/login';
//     }
//     return Promise.reject(msg);
//   }
// );
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const data = error?.response?.data;
    const fallback = { message: error?.message || 'Request failed' };
    return Promise.reject(data ?? fallback);
  }
);
export default api;
