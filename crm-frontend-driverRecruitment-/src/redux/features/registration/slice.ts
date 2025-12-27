import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../api/apiService';

interface UserData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: string;
  password_confirmation: string;
}

interface AuthState {
  user: UserData | null;
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
};

// Async thunk for registration
export const registerUser = createAsyncThunk(
  'authentication/register',
  async (userData: UserData, { rejectWithValue }) => {
    try {
      const response = await api.post('/authentication/register', userData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // You can add synchronous reducers here if needed
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
     
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;