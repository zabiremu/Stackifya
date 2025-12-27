import api from "./apiService";

export type SimpleUser = {
  id: number;
  name: string;
  email: string;
  is_approved: boolean;
};

export const fetchPendingUsers = () =>
  api.get<SimpleUser[]>("/admin/users/pending");
export const fetchApprovedUsers = () =>
  api.get<SimpleUser[]>("/admin/users/approved");
export const approveUser = (id: number) =>
  api.post(`/admin/users/${id}/approve`);
export const revokeUser = (id: number) => api.post(`/admin/users/${id}/revoke`);
export const deleteUser = (id: number) => api.delete(`/admin/users/${id}`);
