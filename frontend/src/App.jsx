import React, { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard'
import HCPList from './pages/HCP/HCPList'
import HCPDetail from './pages/HCP/HCPDetail'
import InteractionList from './pages/Interactions/InteractionList'
import LogInteraction from './pages/Interactions/LogInteraction'
import AIChat from './pages/AIChat/AIChat'
import { fetchHCPs } from './store/slices/hcpSlice'
import { fetchInteractions } from './store/slices/interactionSlice'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    // Load initial data
    dispatch(fetchHCPs())
    dispatch(fetchInteractions())
  }, [dispatch])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/hcp" element={<HCPList />} />
        <Route path="/hcp/:id" element={<HCPDetail />} />
        <Route path="/interactions" element={<InteractionList />} />
        <Route path="/interactions/log" element={<LogInteraction />} />
        <Route path="/ai-chat" element={<AIChat />} />
      </Routes>
    </Layout>
  )
}

export default App
