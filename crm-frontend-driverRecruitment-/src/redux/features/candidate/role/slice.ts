// src/redux/features/roles/candidateRoleSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../../api/apiService';

interface Role {
  id: number;
  name: string;
}

interface CandidateRoleState {
  roles: Role[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  postError: string | null;
}

const initialState: CandidateRoleState = {
  roles: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
};

export const fetchCandidateRoles = createAsyncThunk(
  'candidateRoles/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/candidate-role-list');
      const { data } = response;

      if (data.length > 0) {
        return data as Role[];
      } else {
        return rejectWithValue('Failed to fetch roles');
      }
    } catch (err: any) {
      return rejectWithValue(err || 'Something went wrong');
    }
  }
);

export const postCandidateRole = createAsyncThunk(
  'candidateRoles/post',
  async ({ name }: { name: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/candidate-role-list', { name });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const candidateRoleSlice = createSlice({
  name: 'candidateRoles',
  initialState,
  reducers: {
    resetCandidateRoles: (state) => {
      state.roles = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCandidateRoles.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCandidateRoles.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.roles = action.payload;
      })
      .addCase(fetchCandidateRoles.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(postCandidateRole.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postCandidateRole.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.roles.push(action.payload);
      })
      .addCase(postCandidateRole.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string;
      });
  },
});

export const { resetCandidateRoles } = candidateRoleSlice.actions;
export default candidateRoleSlice.reducer;
