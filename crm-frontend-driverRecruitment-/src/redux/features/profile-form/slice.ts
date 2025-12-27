// src/redux/features/profile-form/slice.ts
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../../../api/apiService";
import {
  CreateFormPayload,
  Form,
  FormsState,
  FormSubmission,
  SubmissionsResponse,
  SubmitFormPayload,
} from "../../../types/FormType";

/* ---------- helpers ---------- */
function parseMaybeJson(value: unknown): any | undefined {
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (Array.isArray(value) || (value && typeof value === "object"))
    return value as any;
  return undefined;
}
function normalizeForm(raw: any): Form {
  const schemaFromServer =
    raw?.schema ??
    parseMaybeJson(raw?.schema_json) ??
    parseMaybeJson(raw?.builder_json) ??
    undefined;

  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    sections: raw.sections ?? null,
    unique_link: raw.unique_link,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
    schema: Array.isArray(schemaFromServer) ? schemaFromServer : undefined,
  };
}

/* ---------- state ---------- */
const initialState: FormsState = {
  forms: [],
  allSubmission: {
    submissions: [],
    next_cursor: null,
    prev_cursor: null,
    per_page: 15,
    has_more: false,
  },
  currentForm: null,
  submissions: [],
  status: "idle",
  error: null,
};

/* ---------- thunks ---------- */
export const fetchForms = createAsyncThunk<
  Form[],
  void,
  { rejectValue: string }
>("new-candidate-profile/fetchForms", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/new-candidate-profile/get-all-form");
    const list = Array.isArray(res.data?.forms) ? res.data.forms : [];
    return list.map(normalizeForm);
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to fetch forms"
    );
  }
});

export const fetchSingleForm = createAsyncThunk<
  Form,
  { token: string },
  { rejectValue: string }
>(
  "new-candidate-profile/get-profile-detail",
  async ({ token }, { rejectWithValue }) => {
    try {
      const res = await api.get("/get-profile-detail", { params: { token } });
      const raw = res.data?.form ?? res.data;
      return normalizeForm(raw);
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch form"
      );
    }
  }
);

export const createForm = createAsyncThunk<
  Form,
  CreateFormPayload,
  { rejectValue: any }
>("new-candidate-profile/createForm", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/new-candidate-profile/create", payload);
    const raw = res.data?.form ?? res.data;
    return normalizeForm(raw);
  } catch (err: any) {
    const errorData = err?.response?.data || {};
    return rejectWithValue({
      message: errorData.message || "Failed to create form",
      errors: errorData.errors || {}
    });
  }
});

export const fetchAllSubmission = createAsyncThunk<
  SubmissionsResponse,
  { per_page?: number; next_cursor?: string | null; form_id?: number } | void,
  { rejectValue: string }
>(
  "new-candidate-profile/fetchAllSubmission",
  async (args, { rejectWithValue }) => {
    try {
      const params: Record<string, unknown> = {};
      if (args && typeof args === "object") {
        if (args.per_page) params.per_page = args.per_page;
        if (args.next_cursor) params.next_cursor = args.next_cursor;
        if (args.form_id) params.form_id = args.form_id;
      }
      const res = await api.get("/new-candidate-profile/get-all-submission", {
        params,
      });
      return res.data as SubmissionsResponse;
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch submissions"
      );
    }
  }
);

export const submitForm = createAsyncThunk<
  FormSubmission,
  SubmitFormPayload,
  { rejectValue: string }
>("form/submitForm", async ({ token, formData }, { rejectWithValue }) => {
  try {
    const res = await api.post("profile-submission", formData, {
      params: { token },
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.submission as FormSubmission;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to submit form"
    );
  }
});

export const updateSubmission = createAsyncThunk<
  FormSubmission,
  { id: number; formData: FormData },
  { rejectValue: string }
>("form/updateSubmission", async ({ id, formData }, { rejectWithValue }) => {
  try {
    const res = await api.post(
      `/new-candidate-profile/submission/${id}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return res.data.submission as FormSubmission;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to update submission"
    );
  }
});

/* ---------- NEW: update schema thunk ---------- */
export const updateFormSchema = createAsyncThunk<
  Form,
  { id: number; schema: any[]; title?: string; description?: string },
  { rejectValue: string }
>(
  "new-candidate-profile/updateFormSchema",
  async (payload, { rejectWithValue }) => {
    try {
      const { id, schema, title, description } = payload;
      const body: any = { schema };
      if (title !== undefined) body.title = title;
      if (description !== undefined) body.description = description;

      const res = await api.put(`/new-candidate-profile/${id}/schema`, body);
      const raw = res.data?.form ?? res.data;
      return normalizeForm(raw);
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to update schema"
      );
    }
  }
);

export const fetchFormByIdAdmin = createAsyncThunk<
  Form,
  { id: number },
  { rejectValue: string }
>(
  "new-candidate-profile/fetchFormByIdAdmin",
  async ({ id }, { rejectWithValue }) => {
    try {
      const res = await api.get(`/new-candidate-profile/${id}`);
      const raw = res.data?.form ?? res.data;
      return normalizeForm(raw);
    } catch (err: any) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to load form"
      );
    }
  }
);

/* ---------- slice ---------- */
const profileFormSlice = createSlice({
  name: "profileForm",
  initialState,
  reducers: {
    setCurrentForm: (state, action: PayloadAction<Form | null>) => {
      state.currentForm = action.payload ? normalizeForm(action.payload) : null;
    },
    clearFormState: (state) => {
      state.currentForm = null;
      state.status = "idle";
      state.error = null;
    },
    resetSubmissions: (state) => {
      state.allSubmission = {
        submissions: [],
        next_cursor: null,
        prev_cursor: null,
        per_page: 15,
        has_more: false,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForms.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchForms.fulfilled, (state, action: PayloadAction<Form[]>) => {
        state.status = "succeeded";
        state.forms = action.payload.map(normalizeForm);
      })
      .addCase(fetchForms.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })

      .addCase(createForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createForm.fulfilled, (state, action: PayloadAction<Form>) => {
        state.status = "succeeded";
        const created = normalizeForm(action.payload);
        state.forms.unshift(created);
        state.currentForm = created;
      })
      .addCase(createForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = typeof action.payload === 'object' && action.payload?.message 
          ? action.payload.message 
          : action.payload || "Unknown error occurred";
      })

      .addCase(fetchSingleForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchSingleForm.fulfilled,
        (state, action: PayloadAction<Form>) => {
          state.status = "succeeded";
          state.currentForm = normalizeForm(action.payload);
        }
      )
      .addCase(fetchSingleForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to fetch single form";
      })

      .addCase(submitForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        submitForm.fulfilled,
        (state, action: PayloadAction<FormSubmission>) => {
          state.status = "succeeded";
          state.submissions.push(action.payload);
        }
      )
      .addCase(submitForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })

      .addCase(updateSubmission.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        updateSubmission.fulfilled,
        (state, action: PayloadAction<FormSubmission>) => {
          state.status = "succeeded";
          // Update in submissions array if exists
          const idx = state.submissions.findIndex(
            (s) => s.id === action.payload.id
          );
          if (idx !== -1) {
            state.submissions[idx] = action.payload;
          }
          // Update in allSubmission if exists
          const allIdx = state.allSubmission.submissions.findIndex(
            (s: any) => s.id === action.payload.id
          );
          if (allIdx !== -1) {
            state.allSubmission.submissions[allIdx] = action.payload;
          }
        }
      )
      .addCase(updateSubmission.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to update submission";
      })

      .addCase(fetchAllSubmission.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllSubmission.fulfilled, (state, action) => {
        state.status = "succeeded";
        const arg: any = (
          action as ReturnType<typeof fetchAllSubmission.fulfilled>
        ).meta?.arg;
        const isLoadMore = !!(arg && arg.next_cursor);
        state.allSubmission = {
          submissions: isLoadMore
            ? [
                ...state.allSubmission.submissions,
                ...action.payload.submissions,
              ]
            : action.payload.submissions,
          next_cursor: action.payload.next_cursor ?? null,
          prev_cursor: action.payload.prev_cursor ?? null,
          per_page: action.payload.per_page,
          has_more: action.payload.has_more,
        };
      })
      .addCase(fetchAllSubmission.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })

      /* NEW: update schema reducers */
      .addCase(updateFormSchema.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        updateFormSchema.fulfilled,
        (state, action: PayloadAction<Form>) => {
          state.status = "succeeded";
          const updated = normalizeForm(action.payload);
          // update in list if present
          const idx = state.forms.findIndex((f) => f.id === updated.id);
          if (idx !== -1) state.forms[idx] = updated;
          // and set as current
          state.currentForm = updated;
        }
      )
      .addCase(updateFormSchema.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to update schema";
      })
      .addCase(fetchFormByIdAdmin.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentForm = normalizeForm(action.payload);
      });
  },
});

export const { setCurrentForm, clearFormState, resetSubmissions } =
  profileFormSlice.actions;
export default profileFormSlice.reducer;

/* selectors */
export const selectFormState = (s: any): FormsState =>
  s.profileForm as FormsState;
export const selectForms = (s: any) => (s.profileForm as FormsState).forms;
export const selectFormStatus = (s: any) =>
  (s.profileForm as FormsState).status;
export const selectFormError = (s: any) => (s.profileForm as FormsState).error;
export const selectCurrentForm = (s: any) =>
  (s.profileForm as FormsState).currentForm;
export const selectAllSubmissions = (s: any) =>
  (s.profileForm as FormsState).allSubmission;
