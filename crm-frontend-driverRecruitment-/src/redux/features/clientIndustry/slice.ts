// src/redux/features/industry/clientIndustrySlice.ts

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../../api/apiService'

interface Industry {
  id: number
  name: string
}

interface ClientIndustryState {
  industry: Industry[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  postStatus: 'idle' | 'loading' | 'succeeded' | 'failed'
  postError: string | null
}

const initialState: ClientIndustryState = {
  industry: [],
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
}

// Thunk to fetch industries
export const fetchClientIndustries = createAsyncThunk(
  'clientIndustries/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/client-industry-list')
      const { data } = response

      if (data.length > 0) {
        return data as Industry[]
      } else {
        return rejectWithValue('Failed to fetch industries')
      }
    } catch (err: any) {
      return rejectWithValue(err || 'Something went wrong')
    }
  }
)

// Thunk to post a new industry
export const postClientIndustry = createAsyncThunk(
  'clientIndustries/post',
  async ({ name }: { name: string }, { rejectWithValue }) => {
    try {
      const response = await api.post('/client-industry-list', { name })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error)
    }
  }
)

const clientIndustrySlice = createSlice({
  name: 'clientIndustries',
  initialState,
  reducers: {
    resetClientIndustries: (state) => {
      state.industry = []
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClientIndustries.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchClientIndustries.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.industry = action.payload
      })
      .addCase(fetchClientIndustries.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })
      .addCase(postClientIndustry.pending, (state) => {
        state.postStatus = 'loading'
        state.postError = null
      })
      .addCase(postClientIndustry.fulfilled, (state, action) => {
        state.postStatus = 'succeeded'
        state.industry.push(action.payload)
      })
      .addCase(postClientIndustry.rejected, (state, action) => {
        state.postStatus = 'failed'
        state.postError = action.payload as string
      })
  },
})

export const { resetClientIndustries } = clientIndustrySlice.actions
export default clientIndustrySlice.reducer
