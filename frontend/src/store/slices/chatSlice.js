import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// Async thunk for AI chat
export const sendChatMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ message, conversationHistory = [] }, { rejectWithValue }) => {
    try {
      const response = await api.post('/ai/chat', {
        message,
        conversation_history: conversationHistory
      })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message)
    }
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I\'m your AI assistant for HCP CRM. I can help you:\n\n• Log interactions with doctors\n• Edit existing interactions\n• View doctor profiles and history\n• Summarize past meetings\n• Schedule follow-ups\n\nHow can I assist you today?',
        timestamp: new Date().toISOString(),
      }
    ],
    loading: false,
    error: null,
    toolCalls: [],
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push({
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      })
    },
    clearChat: (state) => {
      state.messages = [
        {
          id: 'welcome',
          role: 'assistant',
          content: 'Hello! I\'m your AI assistant for HCP CRM. I can help you:\n\n• Log interactions with doctors\n• Edit existing interactions\n• View doctor profiles and history\n• Summarize past meetings\n• Schedule follow-ups\n\nHow can I assist you today?',
          timestamp: new Date().toISOString(),
        }
      ]
      state.toolCalls = []
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push({
          id: Date.now().toString(),
          role: 'assistant',
          content: action.payload.response,
          timestamp: new Date().toISOString(),
          toolCalls: action.payload.tool_calls,
        })
        if (action.payload.tool_calls?.length > 0) {
          state.toolCalls = [...state.toolCalls, ...action.payload.tool_calls]
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          id: Date.now().toString(),
          role: 'assistant',
          content: 'I apologize, but I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
        })
      })
  },
})

export const { addMessage, clearChat, clearError } = chatSlice.actions
export default chatSlice.reducer
