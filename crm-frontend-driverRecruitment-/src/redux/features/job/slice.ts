import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Job, JobPost } from "../../../types/JobInterface";
import api from "../../../api/apiService";

interface PaginationState {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
  perPage: number;
}
// Define the slice state
interface JobState {
  jobs: JobPost[];
   pagination: PaginationState;
  loading: boolean;
  status :'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  postError: string | null;
  fetchError: string | null;
  currentJob: Job | null;
  validationErrors: Record<string, string[]> | null;
}

const initialState: JobState = {
  jobs: [],
   pagination: {
    nextCursor: null,
    prevCursor: null,
    hasMore: false,
    perPage: 15,
  },
  loading: false,
  postStatus: 'idle',
  postError: null,
  fetchError: null,
  currentJob: null,
  status: 'idle',
  error: null,
  validationErrors: null,
};

export const fetchSinglePostJob = createAsyncThunk(
  'job/fetchSingleJobPost',
   async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/job-post/${id}`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
)

export const updatePostJob = createAsyncThunk(
  'job/post',
  async ({ id, jobpost }: { id: number; jobpost: Partial<any> }, { rejectWithValue }) => {
    try {
      let data = jobpost as any;
      if (data instanceof FormData) {
        if (!data.has('_method')) data.append('_method', 'PUT');
      }
      const response = await api.post(`/job-post/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const createPostJob = createAsyncThunk(
  'job/post',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/job-post', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }});
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

export const editJobPost = createAsyncThunk(
    'job/edit',
    async (payload: JobPost, {rejectWithValue}) => {
         try {
      const response = await api.post('/job-post', payload);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error|| 'Failed to edit job');
    }
    }
)


export const deleteJobPost = createAsyncThunk(
  'job/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/job-post/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

// GET all jobs
export const fetchJobs = createAsyncThunk(
  'job/fetchAll',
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
      sort?: {
        field: string;
        direction: 'asc' | 'desc';
      };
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

      const response = await api.get('/job-post',{ params });
      console.log(response)
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error || 'Failed to fetch jobs');
    }
  }
);

export const applyJobAction = createAsyncThunk(
  'job/applyAction',
  async (
    { id, action }: { id: number; action: 'repost' | 'completed' },
    { rejectWithValue }
  ) => {
    try {
      const response = await api.post(`/job-post/${id}/action`, { action });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error || 'Failed to apply action');
    }
  }
);


const jobSlice = createSlice({
  name: 'job',
  initialState,
  reducers: {
    resetStatus(state) {
      state.postStatus = 'idle';
      state.postError = null;
      state.validationErrors = null;
    },
  },
  extraReducers: (builder) => {
    builder
    //delete job
     .addCase(deleteJobPost.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(deleteJobPost.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.postError = null;
        state.jobs = state.jobs.filter(job => job.id !== action.meta.arg);
        // Clear current client if it was the one deleted
        if (state.currentJob && state.currentJob.id === action.meta.arg) {
          state.currentJob = null;
        }
      })
      .addCase(deleteJobPost.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string || 'Failed to delete client'
      
      })

      // fetchSingleJob
    .addCase(fetchSinglePostJob.pending, (state) => {
      state.loading = true;
      state.error = null;
      state.currentJob = null;
    })
    .addCase(fetchSinglePostJob.fulfilled, (state, action) => {
      state.loading = false;
      state.currentJob = action.payload.data;
    })
    .addCase(fetchSinglePostJob.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string || 'Failed to fetch candidate';
    })


    //edit job

 .addCase(editJobPost.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(editJobPost.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        // Update the current jobs if it's the one being updated
      if (state.currentJob && state.currentJob.id === action.payload.id) {
        state.currentJob = action.payload;
      }
      
      // Update the client in the jobs list if it exists there
      const index = state.jobs.findIndex(j => j.id === action.payload.id);
      if (index !== -1) {
        state.jobs[index] = action.payload;
      }
      })
      .addCase(editJobPost.rejected, (state, action) => {
        state.postStatus = 'failed';
        const payload = action.payload as any;
        const apiData = typeof payload === 'object'
          ? (payload?.response?.data ?? payload?.data ?? payload)
          : null;

        state.postError =
          typeof payload === 'string'
            ? payload
            : (apiData?.message ?? payload?.message ?? 'Failed to edit job');

        if (apiData && typeof apiData === 'object') {
          if (apiData.errors && typeof apiData.errors === 'object') {
            const normalized: Record<string, string[]> = {};
            Object.entries(apiData.errors).forEach(([k, v]) => {
              normalized[k] = Array.isArray(v) ? v : [String(v)];
            });
            state.validationErrors = normalized;
          } else {
            const normalized: Record<string, string[]> = {};
            Object.entries(apiData).forEach(([k, v]) => {
              if (k === 'message') return;
              if (v === undefined || v === null) return;
              normalized[k] = Array.isArray(v) ? (v as string[]) : [String(v)];
            });
            state.validationErrors = Object.keys(normalized).length > 0 ? normalized : null;
          }
        } else {
          state.validationErrors = null;
        }
      })

      // Post Job
      .addCase(createPostJob.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(createPostJob.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
    if (state.currentJob && state.currentJob.id === action.payload.id) {
        state.currentJob = action.payload;
      }
      
      // Update the client in the clients list if it exists there
      const index = state.jobs.findIndex(j => j.id === action.payload.id);
      if (index !== -1) {
        state.jobs[index] = action.payload;
      }
      })
      .addCase(createPostJob.rejected, (state, action) => {
        state.postStatus = 'failed';
        const payload = action.payload as any;
        const apiData = typeof payload === 'object'
          ? (payload?.response?.data ?? payload?.data ?? payload)
          : null;

        state.postError =
          typeof payload === 'string'
            ? payload
            : (apiData?.message ?? payload?.message ?? 'Failed to post job');

        if (apiData && typeof apiData === 'object') {
          if (apiData.errors && typeof apiData.errors === 'object') {
            const normalized: Record<string, string[]> = {};
            Object.entries(apiData.errors).forEach(([k, v]) => {
              normalized[k] = Array.isArray(v) ? v : [String(v)];
            });
            state.validationErrors = normalized;
          } else {
            const normalized: Record<string, string[]> = {};
            Object.entries(apiData).forEach(([k, v]) => {
              if (k === 'message') return;
              if (v === undefined || v === null) return;
              normalized[k] = Array.isArray(v) ? (v as string[]) : [String(v)];
            });
            state.validationErrors = Object.keys(normalized).length > 0 ? normalized : null;
          }
        } else {
          state.validationErrors = null;
        }
      })

      // Fetch Jobs
      .addCase(fetchJobs.pending, (state) => {
        state.loading = true;
        state.fetchError = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action: PayloadAction<{
        success: boolean;
        message: string;
        jobs: JobPost[];
        next_cursor: string | null;
        prev_cursor: string | null;
        per_page: number;
        has_more: boolean;
      }>) => {
        state.loading = false;
      state.jobs = action.payload.prev_cursor 
          ? [...state.jobs, ...action.payload.jobs]
          : action.payload.jobs;
          
        state.pagination = {
          nextCursor: action.payload.next_cursor,
          prevCursor: action.payload.prev_cursor,
          hasMore: action.payload.has_more,
          perPage: action.payload.per_page,
        };
        state.error = null;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.fetchError = action.payload as string;
      })
      .addCase(applyJobAction.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(applyJobAction.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        const updated = (action.payload as any).data ?? action.payload;
        const idx = state.jobs.findIndex(j => j.id === updated.id);
        if (idx !== -1) state.jobs[idx] = updated;
      })
      .addCase(applyJobAction.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string;
      });
  },
});

export const { resetStatus } = jobSlice.actions;


export default jobSlice.reducer;