// src/api/me.ts
import api from "./apiService";
import type { AxiosRequestConfig } from "axios";

/** Current signed-in user */
export type Me = {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  is_approved: boolean;
};

/** Lightweight row for admin tables */
export type SimpleUser = {
  id: number;
  name: string;
  email: string;
  is_approved?: boolean;
};

/** Laravel-style pagination shape (if your API returns it) */
export type PaginatedResponse<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

/* ---------- Axios helpers that match your interceptor (return data) ---------- */
const get = <T>(url: string, config?: AxiosRequestConfig) =>
  api.get<T, T>(url, config);
const post = <T>(url: string, data?: any, config?: AxiosRequestConfig) =>
  api.post<T, T>(url, data, config);
const del = <T>(url: string, config?: AxiosRequestConfig) =>
  api.delete<T, T>(url, config);

/* --------------------------------- me -------------------------------------- */
export const fetchMe = async (): Promise<Me> => {
  return get<Me>("/me");
};

/* ----------------------------- Admin: approvals ---------------------------- */
export const listPendingUsers = async (page = 1) =>
  get<SimpleUser[] | PaginatedResponse<SimpleUser>>(
    `/admin/users/pending?paginate=0&page=${page}`
  );

export const listApprovedUsers = async (page = 1) =>
  get<SimpleUser[] | PaginatedResponse<SimpleUser>>(
    `/admin/users/approved?paginate=0&page=${page}`
  );

export const approveUser = async (id: number): Promise<{ ok: true } | any> => {
  return post<{ ok: true }>(`/admin/users/${id}/approve`);
};

export const revokeUser = async (id: number): Promise<{ ok: true } | any> => {
  return post<{ ok: true }>(`/admin/users/${id}/revoke`);
};

export const deleteUser = async (id: number): Promise<{ ok: true } | any> => {
  return del<{ ok: true }>(`/admin/users/${id}`);
};
