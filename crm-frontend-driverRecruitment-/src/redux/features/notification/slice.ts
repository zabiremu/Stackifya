import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../api/apiService';

export interface NotificationItem {
  id: string;
  follow_up_note: string | null;
  follow_up_date: string;
  read_at: string | null;
  created_at: string;
}

interface NotificationState {
  items: NotificationItem[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: NotificationState = {
  items: [],
  status: 'idle',
  error: null,
};

// Thunk to fetch all notifications
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (_, thunkAPI) => {
    try {
      const res = await api.get('/candidate/follow-up-notify');
      return res.data.follow_up;
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Fetch failed');
    }
  }
);

// Thunk to mark one notification as read
export const markNotificationAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (id: string, thunkAPI) => {
    try {
      await api.post(`/candidate/follow-up-notifications/${id}/read`);
      return id; // Just return the ID to update in the reducer
    } catch (err: any) {
      return thunkAPI.rejectWithValue(err.message || 'Failed to mark read');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // Optional: Add a reducer to clear notifications if needed
    clearNotifications: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.map((item: NotificationItem) => ({
          ...item,
          // Ensure dates are properly formatted if needed
          follow_up_date: item.follow_up_date,
          read_at: item.read_at,
        }));
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(markNotificationAsRead.pending, (state, action) => {
        // Optimistically update the notification
        const notification = state.items.find(n => n.id === action.meta.arg);
        if (notification) {
          notification.read_at = new Date().toISOString();
        }
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        // This is now just a confirmation - we already optimistically updated
        const notification = state.items.find(n => n.id === action.payload);
        if (notification) {
          notification.read_at = new Date().toISOString();
        }
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        // Revert the optimistic update if the API call fails
        const notification = state.items.find(n => n.id === action.meta.arg);
        if (notification) {
          notification.read_at = null;
        }
        state.error = action.payload as string;
      });
  },
});

export const { clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;