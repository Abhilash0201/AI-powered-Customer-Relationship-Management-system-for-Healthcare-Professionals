import React from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Bot,
  ClipboardList,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Stethoscope
} from 'lucide-react'
import { toggleSidebar } from '../../store/slices/uiSlice'

const Sidebar = () => {
  const dispatch = useDispatch()
  const { sidebarOpen } = useSelector((state) => state.ui)

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/hcp', icon: Users, label: 'HCP Directory' },
    { path: '/interactions', icon: MessageSquare, label: 'Interactions' },
    { path: '/interactions/log', icon: PlusCircle, label: 'Log Interaction' },
    { path: '/ai-chat', icon: Bot, label: 'AI Assistant' },
  ]

  return (
    <aside
      className={`bg-white border-r border-slate-200 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'
        }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
        {sidebarOpen ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-slate-800">AI CRM HCP</span>
          </div>
        ) : (
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center mx-auto">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
        )}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
        >
          {sidebarOpen ? (
            <ChevronLeft className="w-5 h-5 text-slate-500" />
          ) : (
            <ChevronRight className="w-5 h-5 text-slate-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-2 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive
                ? 'bg-primary-50 text-primary-700'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && (
              <span className="font-medium text-sm">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>


    </aside>
  )
}

export default Sidebar
