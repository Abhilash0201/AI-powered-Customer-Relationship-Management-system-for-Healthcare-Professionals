import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// Async thunks
export const fetchInteractions = createAsyncThunk(
  'interactions/fetchInteractions',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/interactions', { params })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const fetchInteractionById = createAsyncThunk(
  'interactions/fetchInteractionById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/interactions/${id}`)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const createInteraction = createAsyncThunk(
  'interactions/createInteraction',
  async (interactionData, { rejectWithValue }) => {
    try {
      const response = await api.post('/interactions', interactionData)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const updateInteraction = createAsyncThunk(
  'interactions/updateInteraction',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/interactions/${id}`, data)
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const deleteInteraction = createAsyncThunk(
  'interactions/deleteInteraction',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/interactions/${id}`)
      return id
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

export const fetchInteractionSummary = createAsyncThunk(
  'interactions/fetchInteractionSummary',
  async ({ hcpId, numInteractions = 5 }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/interactions/summary/${hcpId}`, {
        params: { num_interactions: numInteractions }
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    interactions: [],
    selectedInteraction: null,
    interactionSummary: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSelectedInteraction: (state) => {
      state.selectedInteraction = null
    },
    clearInteractionSummary: (state) => {
      state.interactionSummary = null
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all interactions
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false
        state.interactions = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch interaction by ID
      .addCase(fetchInteractionById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInteractionById.fulfilled, (state, action) => {
        state.loading = false
        state.selectedInteraction = action.payload
      })
      .addCase(fetchInteractionById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create interaction
      .addCase(createInteraction.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.loading = false
        state.interactions.unshift(action.payload)
      })
      .addCase(createInteraction.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Update interaction
      .addCase(updateInteraction.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        state.loading = false
        const index = state.interactions.findIndex(i => i.id === action.payload.id)
        if (index !== -1) {
          state.interactions[index] = action.payload
        }
        if (state.selectedInteraction?.id === action.payload.id) {
          state.selectedInteraction = action.payload
        }
      })
      .addCase(updateInteraction.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Delete interaction
      .addCase(deleteInteraction.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.loading = false
        state.interactions = state.interactions.filter(i => i.id !== action.payload)
        if (state.selectedInteraction?.id === action.payload) {
          state.selectedInteraction = null
        }
      })
      .addCase(deleteInteraction.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch interaction summary
      .addCase(fetchInteractionSummary.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInteractionSummary.fulfilled, (state, action) => {
        state.loading = false
        state.interactionSummary = action.payload
      })
      .addCase(fetchInteractionSummary.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearSelectedInteraction, clearInteractionSummary, clearError } = interactionSlice.actions
export default interactionSlice.reducer
