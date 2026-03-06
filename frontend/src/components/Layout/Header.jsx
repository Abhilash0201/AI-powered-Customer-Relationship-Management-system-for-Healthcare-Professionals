import React from 'react'
import { useSelector } from 'react-redux'
import { Bell, Search, User } from 'lucide-react'

const Header = () => {
  const { activeTab } = useSelector((state) => state.ui)

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard'
      case 'hcp':
        return 'HCP Directory'
      case 'interactions':
        return 'Interactions'
      case 'ai-chat':
        return 'AI Assistant'
      default:
        return 'AI-First CRM HCP'
    }
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
      {/* Left side - could add breadcrumbs here */}
      <div></div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-64"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 hover:bg-slate-50 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-slate-600" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-800">Sales Rep</p>
            <p className="text-xs text-slate-500">Field Representative</p>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
