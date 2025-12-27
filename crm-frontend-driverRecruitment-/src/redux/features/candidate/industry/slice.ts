// src/redux/features/industry/candidateIndustrySlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../../api/apiService';


interface Industry {
  id: number;
  name: string;
}

interface CandidateIndustryState {
  industry: Industry[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  postError: string | null;
}

const initialState: CandidateIndustryState = {
  industry: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
};

export const fetchCandidateIndustries = createAsyncThunk(
  'candidateIndustries/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/industry-role-list');
      const { data } = response;

      if (data.length > 0) {
        return data as Industry[];
      } else {
        return rejectWithValue('Failed to fetch industries');
      }
    } catch (err: any) {
      return rejectWithValue(err || 'Something went wrong');
    }
  }
);

export const postCandidateIndustry = createAsyncThunk(
  'candidateIndustries/post',
  async ({ name }: { name: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/industry-role-list', { name });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const candidateIndustrySlice = createSlice({
  name: 'candidateIndustries',
  initialState,
  reducers: {
    resetCandidateIndustries: (state) => {
      state.industry = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateIndustries.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCandidateIndustries.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.industry = action.payload;
      })
      .addCase(fetchCandidateIndustries.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(postCandidateIndustry.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postCandidateIndustry.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.industry.push(action.payload);
      })
      .addCase(postCandidateIndustry.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string;
      });
  },
});

export const { resetCandidateIndustries } = candidateIndustrySlice.actions;
export default candidateIndustrySlice.reducer;
