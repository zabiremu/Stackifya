// src/redux/features/roles/candidateClassSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../../api/apiService';

interface Class {
  id: number;
  name: string;
}

interface CandidateClassState {
  classes: Class[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  postError: string | null;
}

const initialState: CandidateClassState = {
  classes: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
};

export const fetchCandidateClasses = createAsyncThunk(
  'candidateClasses/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/candidate-class-list');
     return response.data

    } catch (err: any) {
      return rejectWithValue(err || 'Something went wrong');
    }
  }
);

export const postCandidateClass = createAsyncThunk(
  'candidateClasses/post',
  async ({ name }: { name: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/candidate-class-list', { name });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const candidateClassSlice = createSlice({
  name: 'candidateClasses',
  initialState,
  reducers: {
    resetCandidateClasses: (state) => {
      state.classes = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateClasses.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCandidateClasses.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.classes = action.payload;
      })
      .addCase(fetchCandidateClasses.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(postCandidateClass.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postCandidateClass.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.classes.push(action.payload);
      })
      .addCase(postCandidateClass.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string;
      });
  },
});

export const { resetCandidateClasses } = candidateClassSlice.actions;
export default candidateClassSlice.reducer;
