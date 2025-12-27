import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../api/apiService';

interface VerificationStatus {
  verified: boolean;
  email: string;
  verified_at: string | null;
}

interface VerificationState {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  data: VerificationStatus | null;
  error: string | null;
}

const initialState: VerificationState = {
  status: 'idle',
  data: null,
  error: null,
};

// Async thunk for checking verification status
export const checkVerificationStatus = createAsyncThunk(
  'authentication/verification-status',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await api.get('authentication/verification-status', {
        params: { user_id: userId }
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const verificationSlice = createSlice({
  name: 'verification',
  initialState,
  reducers: {
    clearVerificationError: (state) => {
      state.error = null;
    },
    resetVerificationState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkVerificationStatus.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(checkVerificationStatus.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(checkVerificationStatus.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { clearVerificationError, resetVerificationState } = verificationSlice.actions;
export default verificationSlice.reducer;