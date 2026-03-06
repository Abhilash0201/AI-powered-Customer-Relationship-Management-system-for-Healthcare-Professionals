import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Users,
  MessageSquare,
  Calendar,
  TrendingUp,
  ArrowRight,
  Activity,
  Clock
} from 'lucide-react'
import { setActiveTab } from '../store/slices/uiSlice'
import { fetchHCPs } from '../store/slices/hcpSlice'
import { fetchInteractions } from '../store/slices/interactionSlice'

const Dashboard = () => {
  const dispatch = useDispatch()
  const { hcps } = useSelector((state) => state.hcp)
  const { interactions } = useSelector((state) => state.interactions)

  useEffect(() => {
    dispatch(setActiveTab('dashboard'))
    dispatch(fetchHCPs())
    dispatch(fetchInteractions())
  }, [dispatch])

  // Calculate stats
  const totalHCPs = hcps.length
  const totalInteractions = interactions.length
  const pendingFollowUps = interactions.filter(i => i.follow_up_date && new Date(i.follow_up_date) >= new Date()).length
  const recentInteractions = interactions.slice(0, 5)

  const stats = [
    {
      title: 'Total HCPs',
      value: totalHCPs,
      icon: Users,
      color: 'bg-blue-500',
      link: '/hcp'
    },
    {
      title: 'Total Interactions',
      value: totalInteractions,
      icon: MessageSquare,
      color: 'bg-green-500',
      link: '/interactions'
    },
    {
      title: 'Pending Follow-ups',
      value: pendingFollowUps,
      icon: Calendar,
      color: 'bg-orange-500',
      link: '/interactions'
    },
    {
      title: 'This Month',
      value: interactions.filter(i => {
        const date = new Date(i.interaction_date)
        const now = new Date()
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
      }).length,
      icon: TrendingUp,
      color: 'bg-purple-500',
      link: '/interactions'
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome to AI-First CRM HCP</h1>
        <p className="text-primary-100 mb-4">
          Manage your Healthcare Professional interactions with AI-powered insights
        </p>
        <div className="flex gap-3">
          <Link
            to="/interactions/log"
            className="px-4 py-2 bg-white text-primary-600 rounded-lg font-medium hover:bg-primary-50 transition-colors"
          >
            Log Interaction
          </Link>
          <Link
            to="/ai-chat"
            className="px-4 py-2 bg-primary-500 text-white rounded-lg font-medium hover:bg-primary-400 transition-colors"
          >
            Chat with AI
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-white rounded-xl p-5 border border-slate-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-4 text-sm text-slate-500">
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Interactions */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary-600" />
              Recent Interactions
            </h2>
            <Link
              to="/interactions"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>
          <div className="p-4">
            {recentInteractions.length > 0 ? (
              <div className="space-y-3">
                {recentInteractions.map((interaction) => (
                  <div
                    key={interaction.id}
                    className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg"
                  >
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm">
                        {interaction.hcp?.name || 'Unknown HCP'}
                      </p>
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">
                        {interaction.summary || interaction.notes || 'No summary'}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs text-slate-400">
                          {new Date(interaction.interaction_date).toLocaleDateString()}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          interaction.sentiment === 'very_interested'
                            ? 'bg-green-100 text-green-700'
                            : interaction.sentiment === 'interested'
                            ? 'bg-blue-100 text-blue-700'
                            : interaction.sentiment === 'neutral'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {interaction.sentiment || 'Unknown'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No interactions yet</p>
                <Link
                  to="/interactions/log"
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-1 inline-block"
                >
                  Log your first interaction
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600" />
              Quick Actions
            </h2>
          </div>
          <div className="p-4 space-y-3">
            <Link
              to="/interactions/log"
              className="flex items-center gap-3 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-slate-800">Log Interaction</p>
                <p className="text-sm text-slate-500">Record a new HCP interaction</p>
              </div>
            </Link>

            <Link
              to="/ai-chat"
              className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-slate-800">AI Assistant</p>
                <p className="text-sm text-slate-500">Chat with AI to log interactions</p>
              </div>
            </Link>

            <Link
              to="/hcp"
              className="flex items-center gap-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-slate-800">Browse HCPs</p>
                <p className="text-sm text-slate-500">View all healthcare professionals</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* AI Tools Showcase */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">AI-Powered Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="font-medium text-slate-800 mb-1">Log Interaction</h3>
            <p className="text-sm text-slate-500">
              Use natural language to log interactions. AI extracts key details automatically.
            </p>
          </div>
          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <Activity className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-medium text-slate-800 mb-1">Summarize History</h3>
            <p className="text-sm text-slate-500">
              Get AI-generated summaries of past interactions with any doctor.
            </p>
          </div>
          <div className="p-4 border border-slate-200 rounded-lg">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-medium text-slate-800 mb-1">Schedule Follow-ups</h3>
            <p className="text-sm text-slate-500">
              AI helps schedule and track follow-up reminders with HCPs.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
