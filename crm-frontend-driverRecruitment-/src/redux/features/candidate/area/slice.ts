// src/redux/features/roles/candidateAreaSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../../api/apiService';

interface Area {
  id: number;
  name: string;
}

interface CandidateAreaState {
  areas: Area[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  postError: string | null;
}

const initialState: CandidateAreaState = {
  areas: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
};

export const fetchCandidateAreas = createAsyncThunk(
  'candidateAreas/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/candidate-area-list');
      const { data } = response;

      if (data.length > 0) {
        return data as Area[];
      } else {
        return rejectWithValue('Failed to fetch areas');
      }
    } catch (err: any) {
      return rejectWithValue(err || 'Something went wrong');
    }
  }
);

export const postCandidateArea = createAsyncThunk(
  'candidateAreas/post',
  async ({ name }: { name: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/candidate-area-list', { name });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const candidateAreaSlice = createSlice({
  name: 'candidateAreas',
  initialState,
  reducers: {
    resetCandidateAreas: (state) => {
      state.areas = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateAreas.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCandidateAreas.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.areas = action.payload;
      })
      .addCase(fetchCandidateAreas.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(postCandidateArea.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postCandidateArea.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.areas.push(action.payload);
      })
      .addCase(postCandidateArea.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string;
      });
  },
});

export const { resetCandidateAreas } = candidateAreaSlice.actions;
export default candidateAreaSlice.reducer;
