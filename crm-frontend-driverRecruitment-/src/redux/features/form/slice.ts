// src/store/slices/formSlice.ts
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

/**
 * Initial state
 */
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

/**
 * Thunks
 */
export const fetchForms = createAsyncThunk<
  Form[],
  void,
  { rejectValue: string }
>("form/fetchForms", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/form/get-all-form");
    // Expecting { forms: Form[] }

    return res.data.forms as Form[];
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
>("form/fetchSingleForm", async ({ token }, { rejectWithValue }) => {
  try {
    const res = await api.get("/get-form-detail", { params: { token } });
    // Expecting { form: Form }
    return res.data as Form; // Assuming the response contains 'setting'
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to fetch form"
    );
  }
});

export const createForm = createAsyncThunk<
  Form,
  CreateFormPayload,
  { rejectValue: string }
>("form/createForm", async (payload, { rejectWithValue }) => {
  try {
    // payload: { title, description, sections: SectionKey[] }
    const res = await api.post("/form/create", payload);
    // Expecting { form: Form }
    return res.data.form as Form;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to create form"
    );
  }
});
export const fetchAllSubmission = createAsyncThunk<
  SubmissionsResponse,
  { per_page?: number; next_cursor?: string | null; form_id?: number } | void,
  { rejectValue: string }
>("form/fetchAllSubmission", async (args, { rejectWithValue }) => {
  try {
    const params: any = {};
    if (args?.per_page) params.per_page = args.per_page;
    if (args?.next_cursor) params.next_cursor = args.next_cursor;
    if (args?.form_id) params.form_id = args.form_id;

    const res = await api.get("/form/get-all-submission", { params });

    return res.data as SubmissionsResponse;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to fetch submissions"
    );
  }
});

// export const deleteForm = createAsyncThunk<number, number, { rejectValue: string }>(
//   'form/deleteForm',
//   async (id, { rejectWithValue }) => {
//     try {
//       // Adjust endpoint if your backend differs
//       await api.delete(`/form/${id}`);
//       return id;
//     } catch (err: any) {
//       return rejectWithValue(err?.response?.data?.message || 'Failed to delete form');
//     }
//   }
// );

export const submitForm = createAsyncThunk<
  FormSubmission,
  SubmitFormPayload,
  { rejectValue: string }
>("form/submitForm", async ({ token, payload }, { rejectWithValue }) => {
  try {
    const res = await api.post(
      "/form-submission",
      { payload },
      { params: { token } }
    );
    return res.data.submission as FormSubmission;
  } catch (err: any) {
    return rejectWithValue(
      err?.response?.data?.message || "Failed to submit form"
    );
  }
});

/**
 * Slice
 */
const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    setCurrentForm: (state, action: PayloadAction<Form | null>) => {
      state.currentForm = action.payload;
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
      //singleformFetch

      // fetchForms
      .addCase(fetchForms.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchForms.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.forms = action.payload;
      })
      .addCase(fetchForms.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })

      // createForm
      .addCase(createForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createForm.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.forms.unshift(action.payload); // newest first
        state.currentForm = action.payload;
      })
      .addCase(createForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })
      // fetchSingleForm
      .addCase(fetchSingleForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSingleForm.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentForm = action.payload; // Assuming you're getting the form directly
      })
      .addCase(fetchSingleForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to fetch single form";
      })
      //   // deleteForm
      //   .addCase(deleteForm.pending, (state) => {
      //     state.status = 'loading';
      //     state.error = null;
      //   })
      //   .addCase(deleteForm.fulfilled, (state, action) => {
      //     state.status = 'succeeded';
      //     state.forms = state.forms.filter((f) => f.id !== action.payload);
      //     if (state.currentForm?.id === action.payload) {
      //       state.currentForm = null;
      //     }
      //   })
      //   .addCase(deleteForm.rejected, (state, action) => {
      //     state.status = 'failed';
      //     state.error = action.payload || 'Unknown error occurred';
      //   })

      // submitForm
      .addCase(submitForm.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(submitForm.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.submissions.push(action.payload);
      })
      .addCase(submitForm.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Unknown error occurred";
      })

      .addCase(fetchAllSubmission.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllSubmission.fulfilled, (state, action) => {
        state.status = "succeeded";
        const isLoadMore = !!(action.meta.arg as any)?.next_cursor;
        console.log(action.payload);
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
      });
  },
});

export const { setCurrentForm, clearFormState, resetSubmissions } =
  formSlice.actions;
export default formSlice.reducer;

/**
 * Selectors
 */
export const selectFormState = (s: any) => s.form as FormsState;
export const selectForms = (s: any) => (s.form as FormsState).forms;
export const selectFormStatus = (s: any) => (s.form as FormsState).status;
export const selectFormError = (s: any) => (s.form as FormsState).error;
export const selectCurrentForm = (s: any) => (s.form as FormsState).currentForm;
export const selectAllSubmissions = (s: any) =>
  (s.form as FormsState).allSubmission;
