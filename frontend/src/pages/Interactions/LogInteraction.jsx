import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  User,
  MessageSquare,
  Tag,
  Smile,
  Plus,
  X,
  CheckCircle
} from 'lucide-react'
import { setActiveTab, showNotification } from '../../store/slices/uiSlice'
import { fetchHCPs } from '../../store/slices/hcpSlice'
import { createInteraction } from '../../store/slices/interactionSlice'

const LogInteraction = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { hcps } = useSelector((state) => state.hcp)
  const { loading } = useSelector((state) => state.interactions)

  const preselectedHcpId = searchParams.get('hcpId')

  const [formData, setFormData] = useState({
    hcp_id: preselectedHcpId || '',
    interaction_type: 'meeting',
    summary: '',
    notes: '',
    sentiment: 'neutral',
    interaction_date: new Date().toISOString().split('T')[0],
    follow_up_date: '',
    products: []
  })

  const [selectedProducts, setSelectedProducts] = useState([])
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    dispatch(setActiveTab('interactions'))
    dispatch(fetchHCPs())
  }, [dispatch])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const data = {
      ...formData,
      products: selectedProducts.map(p => ({
        product_id: p.product_id,
        discussion_notes: p.notes
      }))
    }

    const result = await dispatch(createInteraction(data))

    if (result.meta.requestStatus === 'fulfilled') {
      setShowSuccess(true)
      setTimeout(() => {
        navigate('/interactions')
      }, 1500)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const addProduct = () => {
    setSelectedProducts([...selectedProducts, { product_id: '', notes: '' }])
  }

  const removeProduct = (index) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index))
  }

  const updateProduct = (index, field, value) => {
    const updated = [...selectedProducts]
    updated[index][field] = value
    setSelectedProducts(updated)
  }

  if (showSuccess) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Interaction Logged!</h2>
          <p className="text-slate-500">Redirecting to interactions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h1 className="text-2xl font-bold text-slate-800">Log Interaction</h1>
          <p className="text-slate-500 mt-1">
            Record a new interaction with a Healthcare Professional
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* HCP Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Healthcare Professional *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                name="hcp_id"
                value={formData.hcp_id}
                onChange={handleChange}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Select HCP</option>
                {hcps.map(hcp => (
                  <option key={hcp.id} value={hcp.id}>
                    {hcp.name} - {hcp.specialization}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interaction Type & Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Interaction Type *
              </label>
              <div className="relative">
                <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  name="interaction_type"
                  value={formData.interaction_type}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="meeting">Meeting</option>
                  <option value="call">Call</option>
                  <option value="email">Email</option>
                  <option value="video_call">Video Call</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Interaction Date *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  name="interaction_date"
                  value={formData.interaction_date}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Summary */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Summary
            </label>
            <textarea
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              rows={2}
              placeholder="Brief summary of the interaction..."
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Detailed Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              placeholder="Enter detailed notes about the discussion..."
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Sentiment */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Sentiment
            </label>
            <div className="relative">
              <Smile className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                name="sentiment"
                value={formData.sentiment}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="very_interested">Very Interested</option>
                <option value="interested">Interested</option>
                <option value="neutral">Neutral</option>
                <option value="not_interested">Not Interested</option>
              </select>
            </div>
          </div>

          {/* Follow-up Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Follow-up Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                name="follow_up_date"
                value={formData.follow_up_date}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Products Discussed */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">
                Products Discussed
              </label>
              <button
                type="button"
                onClick={addProduct}
                className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>
            <div className="space-y-3">
              {selectedProducts.map((product, index) => (
                <div key={index} className="flex gap-3">
                  <select
                    value={product.product_id}
                    onChange={(e) => updateProduct(index, 'product_id', e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">Select Product</option>
                    <option value="1">DiabetesCare Plus</option>
                    <option value="2">CardioShield</option>
                    <option value="3">OncoTarget</option>
                    <option value="4">NeuroBalance</option>
                    <option value="5">DermaClear</option>
                    <option value="6">AntibioticPro</option>
                  </select>
                  <input
                    type="text"
                    value={product.notes}
                    onChange={(e) => updateProduct(index, 'notes', e.target.value)}
                    placeholder="Discussion notes"
                    className="flex-1 px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => removeProduct(index)}
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Log Interaction
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LogInteraction
