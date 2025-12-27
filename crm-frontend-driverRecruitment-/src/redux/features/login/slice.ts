// features/auth/authSlice.ts
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../../api/apiService';
import { RootState } from '../../store';
import Cookies from 'js-cookie';

// Define types for the auth state
interface AuthState {
  user: User | null;
  token: string | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  email_verified_at?: string;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

const initialState: AuthState = {
  user: typeof window !== 'undefined' ? JSON.parse(Cookies.get('user') || 'null') : null,
  token: typeof window !== 'undefined' ? Cookies.get('token') || null : null,
  status: 'idle',
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await api.post<LoginResponse>('/authentication/login', credentials);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error|| 'Login failed');
    }
  }
);

const authSlice = createSlice({
  name: 'login',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      Cookies.remove('token');
      Cookies.remove('user');
   
    },
    setAuthState: (state, action: PayloadAction<{
      user: User | null;
      token: string | null;
    }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      if (action.payload.user && action.payload.token) {
        Cookies.set('token', action.payload.token, { expires: 7 }); // Expires in 7 days
        Cookies.set('user', JSON.stringify(action.payload.user), { expires: 7 });
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.access_token;
        state.error = null;
        
        // Save to cookies
        Cookies.set('token', action.payload.access_token, { expires: 7 }); // Expires in 7 days
        Cookies.set('user', JSON.stringify(action.payload.user), { expires: 7 });
        
        // Also save to localStorage if needed
      
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Login failed';
      });
  }
});

export const { clearError, logout, setAuthState } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectAuthToken = (state: RootState) => state.auth.token;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectAuthStatus = (state: RootState) => state.auth.status;

export default authSlice.reducer;