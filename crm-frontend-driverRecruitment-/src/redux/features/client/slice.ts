import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import api from "../../../api/apiService";
import  { ClientPost,Client } from "../../../types/ClientInterface";

interface PaginationState {
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
  perPage: number;
}

interface ClientState {
  clients: Client[];
  pagination: PaginationState;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
    postStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
     postError: string | null;
  error: string | null;
  success: boolean;
  currentClient: Client | null;
  message: string | null;
      bulkImportStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  bulkImportError: string | null;
  bulkImportResult: {
    successCount: number;
    errorCount: number;
    errors: Array<{ row: number; message: string }>;
  } | null;
  validationErrors: Record<string, string[]> | null;
}

const initialState: ClientState = {
  clients: [],
  pagination: {
    nextCursor: null,
    prevCursor: null,
    hasMore: false,
    perPage: 15,
  },
  status: 'idle',
  error: null,
  postStatus: 'idle',
  postError: null,
  success: false,
  currentClient: null,
  message: null,
      bulkImportStatus: 'idle',
  bulkImportError: null,
  bulkImportResult: null,
  validationErrors: null,
};

export const postClients = createAsyncThunk(
  'client/postClients', 
  async (client: ClientPost, { rejectWithValue }) => {
    try {
      const response = await api.post('/client', client);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);
export const updateClient = createAsyncThunk(
  'client/updateClient',
  async ({ id, client }: { id: number; client: Partial<ClientPost> }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/client/${id}`, client);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);
export const updateClientWithFiles = createAsyncThunk(
  'client/updateClientWithFiles',
  async ({ id, formData }: { id: number; formData: FormData }, { rejectWithValue }) => {
    try {
      formData.append('_method', 'PUT');
      const response = await api.post(`/client/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);


export const fetchSingleClient = createAsyncThunk(
  'client/fetchSingleClient',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.get(`/client/${id}`);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err);
    }
  }
);
export const fetchClients = createAsyncThunk(
  'client/fetchClients',
  async (
    { 
      cursor, 
      limit = 15, 
      search, 
      filters, 
      sort 
    }: {
      cursor?: string | null;
      limit?: number;
      search?: string;
      filters?: {
        include_in_roster?:string;
        industry?: string;
        // other filters if needed
      };
      sort?: {
        field: string;
        direction: 'asc' | 'desc';
      };
    }, 
    { rejectWithValue }
  ) => {
    try {
      const params: Record<string, any> = { per_page: limit };
      if (cursor) params.next_cursor = cursor;
      if (search) params.search = search;
      
      // Apply filters if they exist
      if (filters) {
       
        if (filters.industry) params.industry = filters.industry;
        if(filters.include_in_roster) params.include_in_roster = filters.include_in_roster;
      }
      
      if (sort) {
        params.sort_by = sort.field;
        params.sort_dir = sort.direction;
      }
      
      const response = await api.get('/client', { params });
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteClient = createAsyncThunk(
  'client/deleteClient',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/client/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error);
    }
  }
);
export const postClientsWithFiles = createAsyncThunk(
  'client/postClientsWithFiles',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/client', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      console.log(error, 'error');
      return rejectWithValue(error);
    }
  }
);
export const bulkImportClients = createAsyncThunk(
  'client/bulkImport',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const response = await api.post('/client/import-bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
     
       return rejectWithValue(
        error || 
        'Import failed'
      );
    }
  }
);

const clientSlice = createSlice({
  name: 'client',
  initialState,
  reducers: {
    resetClientState: () => initialState,
    setCurrentClient: (state, action: PayloadAction<Client>) => {
      state.currentClient = action.payload;
    },
    clearCurrentClient: (state) => {
      state.currentClient = null;
    },
    // updateClientInList: (state, action: PayloadAction<Client>) => {
    //   const index = state.clients.findIndex(c => c.id === action.payload.id);
    //   if (index !== -1) {
    //     state.clients[index] = action.payload;
    //   }
    // },
    resetStatus(state) {
    state.postStatus = 'idle'
      state.postError = null
      state.validationErrors = null
    }
  },
  extraReducers: (builder) => {
    builder
    .addCase(bulkImportClients.pending, (state) => {
        state.bulkImportStatus = 'loading';
        state.bulkImportError = null;
        state.bulkImportResult = null;
      })
      .addCase(bulkImportClients.fulfilled, (state, action) => {
        state.bulkImportStatus = 'succeeded';
        state.bulkImportError = null;
        state.bulkImportResult = {
          successCount: action.payload.success_count || 0,
          errorCount: action.payload.error_count || 0,
          errors: action.payload.errors || [],
        };
      })
      .addCase(bulkImportClients.rejected, (state, action) => {
        state.bulkImportStatus = 'failed';
        console.log(action)
        state.bulkImportError = action.payload as string; // Directly use the error message
        state.bulkImportResult = null;
      })
 .addCase(deleteClient.pending, (state) => {
    state.postStatus = 'loading';
    state.postError = null;
  })
  .addCase(deleteClient.fulfilled, (state, action) => {
    state.postStatus = 'succeeded';
    state.postError = null;
    state.clients = state.clients.filter(client => client.id !== action.meta.arg);
    // Clear current client if it was the one deleted
    if (state.currentClient && state.currentClient.id === action.meta.arg) {
      state.currentClient = null;
    }
  })
  .addCase(deleteClient.rejected, (state, action) => {
    state.postStatus = 'failed';
    state.postError = action.payload as string || 'Failed to delete client'
  
  })

      .addCase(updateClient.pending, (state) => {
      state.postStatus = 'loading';
      state.postError = null;
    })
    .addCase(updateClient.fulfilled, (state, action) => {
      state.postStatus = 'succeeded';
      state.postError = null;
      state.success = action.payload.success;
      state.message = action.payload.message;

      // Update the current client if it's the one being updated
      if (state.currentClient && state.currentClient.id === action.payload.id) {
        state.currentClient = action.payload;
      }
      
      // Update the client in the clients list if it exists there
      const index = state.clients.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.clients[index] = action.payload;
      }
    })
      .addCase(updateClient.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string || 'Failed to update client';
        state.success = false;
        state.message = null;
      })
      .addCase(updateClientWithFiles.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(updateClientWithFiles.fulfilled, (state, action) => {
        state.postStatus = 'succeeded';
        state.postError = null;
        state.success = true;
        state.currentClient = action.payload;
      })
      .addCase(updateClientWithFiles.rejected, (state, action) => {
        state.postStatus = 'failed';
        state.postError = action.payload as string || 'Failed to update client with files';
      })
      .addCase(fetchSingleClient.pending, (state) => {
      state.status = 'loading';
      state.error = null;

    })
    .addCase(fetchSingleClient.fulfilled, (state, action) => {
  
      state.status = 'succeeded';
      state.currentClient = action.payload;
      state.error = null;
    })
    .addCase(fetchSingleClient.rejected, (state, action) => {
      state.status = 'failed';
      state.error = action.payload as string || 'Failed to fetch client';
     
      state.currentClient = null;
    })
      .addCase(postClients.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postClients.fulfilled, (state) => {
        state.postStatus = 'succeeded';
  
        state.postError = null;
        // Add the new client to the beginning of the list
        // state.clients.unshift(action.payload.client);
        // state.currentClient = action.payload.client;
      })
      .addCase(postClients.rejected, (state, action) => {
        console.log('postClients.rejected payload:', action.payload);
        state.postStatus = 'failed';
        const payload = action.payload as any;
        
        // Handle different error formats from backend
        if (payload?.errors && typeof payload.errors === 'object') {
          // Laravel returns validation errors in 'errors' field
          state.validationErrors = payload.errors;
          state.postError = payload.message || 'Validation failed';
        } else if (payload?.message) {
          // General error with message
          state.postError = payload.message;
          state.validationErrors = null;
        } else if (typeof payload === 'string') {
          // Simple string error
          state.postError = payload;
          state.validationErrors = null;
        } else {
          // Fallback for unknown error format
          state.postError = 'Failed to create client';
          state.validationErrors = null;
        }
      })
      .addCase(postClientsWithFiles.pending, (state) => {
        state.postStatus = 'loading';
        state.postError = null;
      })
      .addCase(postClientsWithFiles.fulfilled, (state) => {
        state.postStatus = 'succeeded';
        state.postError = null;
      })
      .addCase(postClientsWithFiles.rejected, (state, action) => {
        state.postStatus = 'failed';
        const payload = action.payload as any;
        
        // Handle different error formats from backend
        if (payload?.errors && typeof payload.errors === 'object') {
          // Laravel returns validation errors in 'errors' field
          state.validationErrors = payload.errors;
          state.postError = payload.message || 'Validation failed';
        } else if (payload?.message) {
          // General error with message
          state.postError = payload.message;
          state.validationErrors = null;
        } else if (typeof payload === 'string') {
          // Simple string error
          state.postError = payload;
          state.validationErrors = null;
        } else {
          // Fallback for unknown error format
          state.postError = 'Failed to create client with files';
          state.validationErrors = null;
        }
      })



      .addCase(fetchClients.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.success = false;
        state.message = null;
      })
    .addCase(fetchClients.fulfilled, (state, action: PayloadAction<{
        success: boolean;
        message: string;
        clients: Client[];
        next_cursor: string | null;
        prev_cursor: string | null;
        per_page: number;
        has_more: boolean;
      }>) => {
        state.status = 'succeeded';
        
        // If we're loading more (cursor exists), append the new clients
        // Otherwise, replace the list (initial load or search)
        state.clients = action.payload.prev_cursor 
          ? [...state.clients, ...action.payload.clients]
          : action.payload.clients;
          
        state.pagination = {
          nextCursor: action.payload.next_cursor,
          prevCursor: action.payload.prev_cursor,
          hasMore: action.payload.has_more,
          perPage: action.payload.per_page,
        };
        state.success = action.payload.success;
        state.message = action.payload.message;
        state.error = null;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch clients';
        state.success = false;
        state.message = null;
        state.clients = [];
        state.pagination = {
          nextCursor: null,
          prevCursor: null,
          hasMore: false,
          perPage: 15,
        };
      });
      
  },
});

export const { 
  resetClientState, 
  setCurrentClient, 
  clearCurrentClient,
    resetStatus
} = clientSlice.actions;

export default clientSlice.reducer;