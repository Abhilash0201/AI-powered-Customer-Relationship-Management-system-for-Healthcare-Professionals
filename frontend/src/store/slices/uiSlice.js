import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    activeTab: 'dashboard',
    modalOpen: false,
    modalType: null,
    modalData: null,
    notification: null,
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    openModal: (state, action) => {
      state.modalOpen = true
      state.modalType = action.payload.type
      state.modalData = action.payload.data || null
    },
    closeModal: (state) => {
      state.modalOpen = false
      state.modalType = null
      state.modalData = null
    },
    showNotification: (state, action) => {
      state.notification = {
        type: action.payload.type || 'info',
        message: action.payload.message,
        id: Date.now(),
      }
    },
    clearNotification: (state) => {
      state.notification = null
    },
  },
})

export const {
  toggleSidebar,
  setSidebarOpen,
  setActiveTab,
  openModal,
  closeModal,
  showNotification,
  clearNotification,
} = uiSlice.actions

export default uiSlice.reducer
