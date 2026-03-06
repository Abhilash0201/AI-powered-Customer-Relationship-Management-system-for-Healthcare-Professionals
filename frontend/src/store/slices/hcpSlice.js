import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// Async thunks
export const fetchHCPs = createAsyncThunk(
  'hcp/fetchHCPs',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/hcp', { params })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const fetchHCPById = createAsyncThunk(
  'hcp/fetchHCPById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/hcp/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const fetchHCPProfile = createAsyncThunk(
  'hcp/fetchHCPProfile',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/hcp/${id}/profile`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const createHCP = createAsyncThunk(
  'hcp/createHCP',
  async (hcpData, { rejectWithValue }) => {
    try {
      const response = await api.post('/hcp', hcpData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const updateHCP = createAsyncThunk(
  'hcp/updateHCP',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/hcp/${id}`, data)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const deleteHCP = createAsyncThunk(
  'hcp/deleteHCP',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/hcp/${id}`)
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

const hcpSlice = createSlice({
  name: 'hcp',
  initialState: {
    hcps: [],
    selectedHCP: null,
    hcpProfile: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedHCP: (state) => {
      state.selectedHCP = null
    },
    clearHCPProfile: (state) => {
      state.hcpProfile = null
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all HCPs
      .addCase(fetchHCPs.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.loading = false
        state.hcps = action.payload
      })
      .addCase(fetchHCPs.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch HCP by ID
      .addCase(fetchHCPById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchHCPById.fulfilled, (state, action) => {
        state.loading = false
        state.selectedHCP = action.payload
      })
      .addCase(fetchHCPById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch HCP Profile
      .addCase(fetchHCPProfile.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchHCPProfile.fulfilled, (state, action) => {
        state.loading = false
        state.hcpProfile = action.payload
      })
      .addCase(fetchHCPProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create HCP
      .addCase(createHCP.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createHCP.fulfilled, (state, action) => {
        state.loading = false
        state.hcps.push(action.payload)
      })
      .addCase(createHCP.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update HCP
      .addCase(updateHCP.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateHCP.fulfilled, (state, action) => {
        state.loading = false
        const index = state.hcps.findIndex(h => h.id === action.payload.id)
        if (index !== -1) {
          state.hcps[index] = action.payload
        }
        if (state.selectedHCP?.id === action.payload.id) {
          state.selectedHCP = action.payload
        }
      })
      .addCase(updateHCP.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete HCP
      .addCase(deleteHCP.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteHCP.fulfilled, (state, action) => {
        state.loading = false
        state.hcps = state.hcps.filter(h => h.id !== action.payload)
        if (state.selectedHCP?.id === action.payload) {
          state.selectedHCP = null
        }
      })
      .addCase(deleteHCP.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearSelectedHCP, clearHCPProfile, clearError } = hcpSlice.actions
export default hcpSlice.reducer
