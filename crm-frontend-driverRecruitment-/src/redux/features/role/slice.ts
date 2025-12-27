// src/redux/features/roles/clientRoleSlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../../api/apiService'

interface Role {
  id: number
  name: string
}

interface ClientRoleState {
  roles: Role[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed',
  postError: string | null
}

const initialState: ClientRoleState = {
  roles: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null
}

// Thunk to fetch roles
export const fetchClientRoles = createAsyncThunk(
  'clientRoles/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/role-client');
      const {  data } = response; 
 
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
export const postClientRole = createAsyncThunk(
  'clientRoles/post',
  async ({name}: {name:string}, {rejectWithValue}) =>{
    try{
      const response = await api.post('/role-client',{ name });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
)

const clientRoleSlice = createSlice({
  name: 'clientRoles',
  initialState,
  reducers: {
    resetClientRoles: (state) => {
      state.roles = []
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClientRoles.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchClientRoles.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.roles = action.payload
      })
      .addCase(fetchClientRoles.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })

    .addCase(postClientRole.pending, (state) => {
      state.postStatus = 'loading'
      state.postError = null
    })
    .addCase(postClientRole.fulfilled, (state, action) => {
      state.postStatus = 'succeeded'
      state.roles.push(action.payload) 
    })
    .addCase(postClientRole.rejected, (state, action) => {
      state.postStatus = 'failed'
      state.postError = action.payload as string
    })
  },
})

export const { resetClientRoles } = clientRoleSlice.actions
export default clientRoleSlice.reducer
