import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  MapPin,
  Building2,
  Stethoscope,
  ChevronRight,
  Filter
} from 'lucide-react'
import { setActiveTab } from '../../store/slices/uiSlice'
import { fetchHCPs } from '../../store/slices/hcpSlice'

const HCPList = () => {
  const dispatch = useDispatch()
  const { hcps, loading } = useSelector((state) => state.hcp)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSpecialization, setFilterSpecialization] = useState('')

  useEffect(() => {
    dispatch(setActiveTab('hcp'))
    dispatch(fetchHCPs())
  }, [dispatch])

  // Get unique specializations
  const specializations = [...new Set(hcps.map(h => h.specialization).filter(Boolean))]

  // Filter HCPs
  const filteredHCPs = hcps.filter(hcp => {
    const matchesSearch =
      hcp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hcp.hospital?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hcp.location?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSpecialization = !filterSpecialization || hcp.specialization === filterSpecialization
    return matchesSearch && matchesSpecialization
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">HCP Directory</h1>
          <p className="text-slate-500 mt-1">
            Manage and view all Healthcare Professionals
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
          <Plus className="w-4 h-4" />
          Add HCP
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, hospital, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <select
            value={filterSpecialization}
            onChange={(e) => setFilterSpecialization(e.target.value)}
            className="pl-10 pr-8 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer"
          >
            <option value="">All Specializations</option>
            {specializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </div>
      </div>

      {/* HCP Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : filteredHCPs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHCPs.map((hcp) => (
            <Link
              key={hcp.id}
              to={`/hcp/${hcp.id}`}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary-600">
                    {hcp.name?.charAt(0)}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 transition-colors" />
              </div>

              <h3 className="font-semibold text-slate-800 mb-1">{hcp.name}</h3>

              <div className="space-y-2">
                {hcp.specialization && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Stethoscope className="w-4 h-4 text-slate-400" />
                    {hcp.specialization}
                  </div>
                )}
                {hcp.hospital && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    {hcp.hospital}
                  </div>
                )}
                {hcp.location && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {hcp.location}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  View Profile & Interactions
                </span>
                <span className="text-xs px-2 py-1 bg-primary-50 text-primary-600 rounded-full">
                  Active
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-800 mb-1">No HCPs found</h3>
          <p className="text-slate-500">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  )
}

export default HCPList
