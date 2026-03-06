import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  Filter,
  MessageSquare,
  Calendar,
  User,
  ChevronRight,
  Edit2,
  Trash2,
  Phone,
  Mail,
  Video
} from 'lucide-react'
import { setActiveTab } from '../../store/slices/uiSlice'
import { fetchInteractions, deleteInteraction } from '../../store/slices/interactionSlice'

const InteractionList = () => {
  const dispatch = useDispatch()
  const { interactions, loading } = useSelector((state) => state.interactions)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')

  useEffect(() => {
    dispatch(setActiveTab('interactions'))
    dispatch(fetchInteractions())
  }, [dispatch])

  // Get unique interaction types
  const interactionTypes = [...new Set(interactions.map(i => i.interaction_type).filter(Boolean))]

  // Filter interactions
  const filteredInteractions = interactions.filter(interaction => {
    const matchesSearch =
      interaction.hcp?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interaction.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interaction.notes?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = !filterType || interaction.interaction_type === filterType
    const matchesSentiment = !filterSentiment || interaction.sentiment === filterSentiment
    return matchesSearch && matchesType && matchesSentiment
  })

  const getInteractionIcon = (type) => {
    switch (type) {
      case 'call':
        return Phone
      case 'email':
        return Mail
      case 'video_call':
        return Video
      default:
        return MessageSquare
    }
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this interaction?')) {
      dispatch(deleteInteraction(id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Interactions</h1>
          <p className="text-slate-500 mt-1">
            View and manage all HCP interactions
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/interactions/log"
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Log Interaction
          </Link>
          <Link
            to="/ai-chat"
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            AI Chat
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search interactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Types</option>
            {interactionTypes.map(type => (
              <option key={type} value={type}>{type.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>
          <select
            value={filterSentiment}
            onChange={(e) => setFilterSentiment(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">All Sentiments</option>
            <option value="very_interested">Very Interested</option>
            <option value="interested">Interested</option>
            <option value="neutral">Neutral</option>
            <option value="not_interested">Not Interested</option>
          </select>
        </div>
      </div>

      {/* Interactions List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredInteractions.length > 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="divide-y divide-slate-200">
            {filteredInteractions.map((interaction) => {
              const Icon = getInteractionIcon(interaction.interaction_type)
              return (
                <div
                  key={interaction.id}
                  className="p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Link
                              to={`/hcp/${interaction.hcp_id}`}
                              className="font-medium text-slate-800 hover:text-primary-600 transition-colors"
                            >
                              {interaction.hcp?.name || 'Unknown HCP'}
                            </Link>
                            <span className="text-slate-400">•</span>
                            <span className="text-sm text-slate-500 capitalize">
                              {interaction.interaction_type?.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 line-clamp-2">
                            {interaction.summary || interaction.notes || 'No summary available'}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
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
                            {interaction.follow_up_date && (
                              <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full">
                                Follow-up: {new Date(interaction.follow_up_date).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4 text-slate-500" />
                          </button>
                          <button
                            onClick={() => handleDelete(interaction.id)}
                            className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-1">No interactions found</h3>
          <p className="text-slate-500 mb-4">
            Start by logging your first interaction
          </p>
          <Link
            to="/interactions/log"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Log Interaction
          </Link>
        </div>
      )}
    </div>
  )
}

export default InteractionList
