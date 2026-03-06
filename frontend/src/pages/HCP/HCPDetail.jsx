import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Stethoscope,
  MessageSquare,
  Calendar,
  TrendingUp,
  Clock,
  Edit
} from 'lucide-react'
import { setActiveTab } from '../../store/slices/uiSlice'
import { fetchHCPProfile, clearHCPProfile } from '../../store/slices/hcpSlice'

const HCPDetail = () => {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { hcpProfile, loading } = useSelector((state) => state.hcp)

  useEffect(() => {
    dispatch(setActiveTab('hcp'))
    dispatch(fetchHCPProfile(id))

    return () => {
      dispatch(clearHCPProfile())
    }
  }, [dispatch, id])

  if (loading || !hcpProfile) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const { hcp, total_interactions, recent_interactions, pending_follow_ups } = hcpProfile

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/hcp"
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to HCP Directory
      </Link>

      {/* Profile Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-primary-600">
              {hcp.name?.charAt(0)}
            </span>
          </div>
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">{hcp.name}</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  {hcp.specialization && (
                    <span className="flex items-center gap-1 text-sm text-slate-600">
                      <Stethoscope className="w-4 h-4" />
                      {hcp.specialization}
                    </span>
                  )}
                  {hcp.hospital && (
                    <span className="flex items-center gap-1 text-sm text-slate-600">
                      <Building2 className="w-4 h-4" />
                      {hcp.hospital}
                    </span>
                  )}
                  {hcp.location && (
                    <span className="flex items-center gap-1 text-sm text-slate-600">
                      <MapPin className="w-4 h-4" />
                      {hcp.location}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  to={`/interactions/log?hcpId=${hcp.id}`}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Log Interaction
                </Link>
                <button className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                  <Edit className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-100">
              {hcp.contact_email && (
                <a
                  href={`mailto:${hcp.contact_email}`}
                  className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-600 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  {hcp.contact_email}
                </a>
              )}
              {hcp.contact_phone && (
                <a
                  href={`tel:${hcp.contact_phone}`}
                  className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-600 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  {hcp.contact_phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{total_interactions}</p>
              <p className="text-sm text-slate-500">Total Interactions</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{pending_follow_ups.length}</p>
              <p className="text-sm text-slate-500">Pending Follow-ups</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">
                {recent_interactions[0]?.interaction_date
                  ? new Date(recent_interactions[0].interaction_date).toLocaleDateString()
                  : 'N/A'}
              </p>
              <p className="text-sm text-slate-500">Last Interaction</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Interactions */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary-600" />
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
          {recent_interactions.length > 0 ? (
            <div className="space-y-3">
              {recent_interactions.slice(0, 5).map((interaction) => (
                <div
                  key={interaction.id}
                  className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg"
                >
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-slate-800 capitalize">
                        {interaction.interaction_type}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(interaction.interaction_date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">
                      {interaction.summary || interaction.notes || 'No summary available'}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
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
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Follow-up: {new Date(interaction.follow_up_date).toLocaleDateString()}
                        </span>
                      )}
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
                to={`/interactions/log?hcpId=${hcp.id}`}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium mt-1 inline-block"
              >
                Log your first interaction
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Pending Follow-ups */}
      {pending_follow_ups.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Pending Follow-ups
            </h2>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {pending_follow_ups.map((followUp) => (
                <div
                  key={followUp.id}
                  className="flex items-center justify-between p-4 bg-orange-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {new Date(followUp.follow_up_date).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-slate-600">{followUp.description}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 bg-orange-200 text-orange-800 rounded-full">
                    {followUp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HCPDetail
