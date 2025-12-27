import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../../api/apiService";
import { Candidate } from "../../../types/CandidateInterface";

interface PaginationState {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
  perPage: number;
}

interface CandidateState {
  candidates: Candidate[];
  pagination: PaginationState;
  status: "idle" | "loading" | "succeeded" | "failed";
  postStatus: "idle" | "loading" | "succeeded" | "failed";
  updateStatus: "idle" | "loading" | "succeeded" | "failed";
  deleteStatus: "idle" | "loading" | "succeeded" | "failed";
  postError: string | null;
  error: string | null;
  updateError: string | null;
  deleteError: string | null;
  success: boolean;
  currentCandidate: Candidate | null;
  message: string | null;
  singleStatus: "idle" | "loading" | "succeeded" | "failed";
  singleError: string | null;
  bulkImportStatus: "idle" | "loading" | "succeeded" | "failed";
  bulkImportError: string | null;
  bulkImportResult: {
    successCount: number;
    errorCount: number;
    errors: Array<{ row: number; message: string }>;
  } | null;
  validationErrors: Record<string, string[]> | null;
}

const initialState: CandidateState = {
  candidates: [],
  pagination: { nextCursor: null, prevCursor: null, hasMore: false, perPage: 15 },
  status: "idle",
  postStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",
  updateError: null,
  deleteError: null,
  postError: null,
  error: null,
  success: false,
  currentCandidate: null,
  message: null,
  singleStatus: "idle",
  singleError: null,
  bulkImportStatus: "idle",
  bulkImportError: null,
  bulkImportResult: null,
  validationErrors: null,
};

// ---- helpers: normalize API shapes safely (fixes "saved but not showing") ----
const extractCandidate = (payload: any): Candidate | null => {
  if (!payload) return null;

  // common API shapes: { data: candidate }, { candidate: candidate }, or candidate directly
  const direct = payload as Candidate;
  const fromData = payload?.data as Candidate | undefined;
  const fromCandidate = payload?.candidate as Candidate | undefined;

  if (direct && typeof direct === "object" && "id" in direct) return direct;
  if (fromData && typeof fromData === "object" && "id" in fromData) return fromData;
  if (fromCandidate && typeof fromCandidate === "object" && "id" in fromCandidate)
    return fromCandidate;

  // fallback: if backend nests deeper, return whatever object it gave (prevents nulls)
  return (fromData ?? fromCandidate ?? direct) as Candidate;
};

const extractCandidatesList = (payload: any): Candidate[] => {
  if (!payload) return [];
  // common shapes: { candidate: [...] } or { data: { candidate: [...] } } etc.
  return (
    payload?.candidate ??
    payload?.candidates ??
    payload?.data?.candidate ??
    payload?.data?.candidates ??
    []
  );
};

// NOTE: apiService returns "response.data" already, so DO NOT use response.data here.
export const fetchCandidates = createAsyncThunk(
  "candidate/fetchCandidates",
  async (
    {
      cursor,
      limit = 15,
      search,
      filters,
      sort,
    }: {
      cursor?: string | null;
      limit?: number;
      search?: string;
      filters?: Record<string, any>;
      sort?: { field: string; direction: "asc" | "desc" };
    },
    { rejectWithValue }
  ) => {
    try {
      const params: Record<string, any> = { per_page: limit };
      if (cursor) params.cursor = cursor;
      if (search) params.search = search;
      if (filters) Object.assign(params, filters);
      if (sort) {
        params.sort_by = sort.field;
        params.sort_dir = sort.direction;
      }

      const payload = await api.get("/candidate", { params });
      return payload;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const fetchCandidateById = createAsyncThunk(
  "candidate/fetchCandidateById",
  async (id: string, { rejectWithValue }) => {
    try {
      const payload = await api.get(`/candidate/${id}`);
      return payload;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const updateCandidate = createAsyncThunk(
  "candidate/updateCandidate",
  async ({ id, data }: { id: string; data: FormData }, { rejectWithValue }) => {
    try {
      const payload = await api.post(`/candidate/update/${id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return payload;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const deleteCandidate = createAsyncThunk(
  "candidate/deleteCandidate",
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/candidate/${id}`);
      return { id };
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const postCandidate = createAsyncThunk(
  "candidate/postCandidate",
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const payload = await api.post("/candidate", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return payload;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const postCandidateBulkImport = createAsyncThunk(
  "candidate/import-bulk",
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const payload = await api.post("/candidate/import-bulk", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return payload;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const candidateSlice = createSlice({
  name: "candidate",
  initialState,
  reducers: {
    resetStatus(state) {
      state.postStatus = "idle";
      state.postError = null;
      state.updateStatus = "idle";
      state.updateError = null;
      state.deleteStatus = "idle";
      state.deleteError = null;
      state.status = "idle";
      state.error = null;
      state.bulkImportStatus = "idle";
      state.bulkImportError = null;
      state.bulkImportResult = null;
      state.validationErrors = null;
    },
    setCurrentCandidate(state, action) {
      state.currentCandidate = action.payload;
    },
    clearCurrentCandidate(state) {
      state.currentCandidate = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Bulk import
      .addCase(postCandidateBulkImport.pending, (state) => {
        state.bulkImportStatus = "loading";
        state.bulkImportError = null;
        state.bulkImportResult = null;
      })
      .addCase(postCandidateBulkImport.fulfilled, (state, action) => {
        state.bulkImportStatus = "succeeded";
        state.bulkImportResult = {
          successCount: action.payload?.success_count || 0,
          errorCount: action.payload?.error_count || 0,
          errors: action.payload?.errors || [],
        };
        if ((action.payload?.success_count || 0) > 0) {
          state.candidates = [];
        }
      })
      .addCase(postCandidateBulkImport.rejected, (state, action) => {
        state.bulkImportStatus = "failed";
        const payload: any = action.payload;
        state.bulkImportError =
          payload?.message ?? "Failed to import candidates";
        state.bulkImportResult = null;
      })

      // Fetch single candidate
      .addCase(fetchCandidateById.pending, (state) => {
        state.singleStatus = "loading";
        state.singleError = null;
        state.currentCandidate = null;
      })
      .addCase(fetchCandidateById.fulfilled, (state, action) => {
        state.singleStatus = "succeeded";
        state.currentCandidate = extractCandidate(action.payload);
      })
      .addCase(fetchCandidateById.rejected, (state, action) => {
        state.singleStatus = "failed";
        const payload: any = action.payload;
        state.singleError = payload?.message ?? "Failed to fetch candidate";
      })

      // Fetch candidates list
      .addCase(fetchCandidates.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.status = "succeeded";

        const list = extractCandidatesList(action.payload);

        if (action.meta.arg.cursor) {
          state.candidates = [...state.candidates, ...list];
        } else {
          state.candidates = list;
        }

        state.pagination = {
          nextCursor: action.payload?.next_cursor || null,
          prevCursor: action.payload?.prev_cursor || null,
          hasMore: action.payload?.has_more || false,
          perPage: action.payload?.per_page || 15,
        };

        state.success = action.payload?.success ?? true;
        state.message = action.payload?.message ?? null;
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.status = "failed";
        const payload: any = action.payload;
        state.error = payload?.message ?? "Failed to fetch candidates";
      })

      // Post candidate
      .addCase(postCandidate.pending, (state) => {
        state.postStatus = "loading";
        state.postError = null;
        state.validationErrors = null;
      })
      .addCase(postCandidate.fulfilled, (state, action) => {
        state.postStatus = "succeeded";
        state.postError = null;

        const created = extractCandidate(action.payload);
        if (created) state.candidates.unshift(created);
      })
      .addCase(postCandidate.rejected, (state, action) => {
        state.postStatus = "failed";
        const payload: any = action.payload;

        state.postError =
          typeof payload === "string"
            ? payload
            : payload?.message ?? "Failed to create candidate";

        state.validationErrors =
          typeof payload === "object" ? payload?.errors ?? null : null;
      })

      // Update candidate
      .addCase(updateCandidate.pending, (state) => {
        state.updateStatus = "loading";
        state.updateError = null;
        state.validationErrors = null;
      })
      .addCase(updateCandidate.fulfilled, (state, action) => {
        state.updateStatus = "succeeded";
        state.updateError = null;

        const updated = extractCandidate(action.payload);
        if (!updated?.id) return;

        const index = state.candidates.findIndex((c) => c.id === updated.id);
        if (index !== -1) state.candidates[index] = updated;

        if (state.currentCandidate?.id === updated.id) {
          state.currentCandidate = updated;
        }
      })
      .addCase(updateCandidate.rejected, (state, action) => {
        state.updateStatus = "failed";
        const payload: any = action.payload;

        state.updateError =
          typeof payload === "string"
            ? payload
            : payload?.message ?? "Failed to update candidate";

        // normalize any validation errors
        const apiErrors = payload?.errors;
        if (apiErrors && typeof apiErrors === "object") {
          const normalized: Record<string, string[]> = {};
          Object.entries(apiErrors).forEach(([k, v]) => {
            normalized[k] = Array.isArray(v) ? v : [String(v)];
          });
          state.validationErrors = normalized;
        } else {
          state.validationErrors = null;
        }
      })

      // Delete candidate
      .addCase(deleteCandidate.pending, (state) => {
        state.deleteStatus = "loading";
        state.deleteError = null;
      })
      .addCase(deleteCandidate.fulfilled, (state, action) => {
        state.deleteStatus = "succeeded";
        state.deleteError = null;

        state.candidates = state.candidates.filter((c) => c.id !== action.payload.id);
        if (state.currentCandidate?.id === action.payload.id) {
          state.currentCandidate = null;
        }
      })
      .addCase(deleteCandidate.rejected, (state, action) => {
        state.deleteStatus = "failed";
        const payload: any = action.payload;
        state.deleteError = payload?.message ?? "Failed to delete candidate";
      });
  },
});

export const { resetStatus, setCurrentCandidate, clearCurrentCandidate } =
  candidateSlice.actions;

export default candidateSlice.reducer;
