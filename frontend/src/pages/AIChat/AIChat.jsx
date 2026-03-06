import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Send,
  Bot,
  User,
  Sparkles,
  MessageSquare,
  Edit3,
  UserSearch,
  FileText,
  Calendar,
  Search,
  Pill,
  Trash2,
  RefreshCw
} from 'lucide-react'
import { setActiveTab } from '../../store/slices/uiSlice'
import { addMessage, sendChatMessage, clearChat } from '../../store/slices/chatSlice'

const AIChat = () => {
  const dispatch = useDispatch()
  const { messages, loading, toolCalls } = useSelector((state) => state.chat)
  const [inputMessage, setInputMessage] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    dispatch(setActiveTab('ai-chat'))
  }, [dispatch])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputMessage.trim()) return

    const userMessage = inputMessage.trim()
    setInputMessage('')

    // Add user message to chat
    dispatch(addMessage({
      role: 'user',
      content: userMessage
    }))

    // Get conversation history for context
    const conversationHistory = messages.map(m => ({
      role: m.role,
      content: m.content
    }))

    // Send to AI
    dispatch(sendChatMessage({
      message: userMessage,
      conversationHistory
    }))
  }

  const handleQuickAction = (action) => {
    setInputMessage(action)
  }

  const getToolIcon = (toolName) => {
    switch (toolName) {
      case 'log_interaction':
        return MessageSquare
      case 'edit_interaction':
        return Edit3
      case 'fetch_hcp_profile':
        return UserSearch
      case 'summarize_interactions':
        return FileText
      case 'schedule_follow_up':
        return Calendar
      case 'search_hcp':
        return Search
      case 'get_products':
        return Pill
      default:
        return Sparkles
    }
  }

  const getToolLabel = (toolName) => {
    switch (toolName) {
      case 'log_interaction':
        return 'Log Interaction'
      case 'edit_interaction':
        return 'Edit Interaction'
      case 'fetch_hcp_profile':
        return 'Fetch HCP Profile'
      case 'summarize_interactions':
        return 'Summarize Interactions'
      case 'schedule_follow_up':
        return 'Schedule Follow-up'
      case 'search_hcp':
        return 'Search HCP'
      case 'get_products':
        return 'Get Products'
      default:
        return toolName
    }
  }

  const quickActions = [
    {
      label: 'Log meeting with Dr. Sharma',
      action: 'I met Dr. Sharma today and discussed our new diabetes drug. He seemed interested but wants more clinical data.'
    },
    {
      label: 'Show Dr. Patel profile',
      action: 'Show me Dr. Patel profile and recent interactions'
    },
    {
      label: 'Summarize Dr. Rao meetings',
      action: 'Summarize my last 3 meetings with Dr. Rao'
    },
    {
      label: 'Schedule follow-up',
      action: 'Schedule a follow-up with Dr. Mehta in 2 weeks to discuss the oncology product'
    }
  ]

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Bot className="w-7 h-7 text-primary-600" />
            AI Assistant
          </h1>
          <p className="text-slate-500 mt-1">
            Chat with AI to log interactions, view profiles, and get insights
          </p>
        </div>
        <button
          onClick={() => dispatch(clearChat())}
          className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Clear Chat
        </button>
      </div>

      {/* Tool Usage Stats */}
      {toolCalls.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-3 mb-4">
          <p className="text-xs font-medium text-slate-500 mb-2">AI Tools Used:</p>
          <div className="flex flex-wrap gap-2">
            {[...new Set(toolCalls)].map((tool, index) => {
              const Icon = getToolIcon(tool)
              return (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-primary-50 text-primary-700 text-xs rounded-full"
                >
                  <Icon className="w-3 h-3" />
                  {getToolLabel(tool)}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Chat Container */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={message.id || index}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary-600" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 message-animation ${
                  message.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                {message.toolCalls && message.toolCalls.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-200/50">
                    <p className="text-xs opacity-70 mb-1">Tools used:</p>
                    <div className="flex flex-wrap gap-1">
                      {message.toolCalls.map((tool, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/20 text-xs rounded"
                        >
                          {getToolLabel(tool)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {message.role === 'user' && (
                <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-primary-600" />
              </div>
              <div className="bg-slate-100 rounded-2xl px-4 py-3">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        {messages.length <= 2 && (
          <div className="px-4 pb-2">
            <p className="text-xs text-slate-500 mb-2">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickAction(action.action)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-full transition-colors"
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-slate-200">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your message... (e.g., 'I met Dr. Sharma today...')"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="px-4 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>

      {/* AI Capabilities */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <MessageSquare className="w-5 h-5 text-blue-600 mb-2" />
          <p className="text-xs font-medium text-slate-800">Log Interaction</p>
          <p className="text-xs text-slate-500">Natural language logging</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <Edit3 className="w-5 h-5 text-green-600 mb-2" />
          <p className="text-xs font-medium text-slate-800">Edit Records</p>
          <p className="text-xs text-slate-500">Modify existing data</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <UserSearch className="w-5 h-5 text-purple-600 mb-2" />
          <p className="text-xs font-medium text-slate-800">View Profiles</p>
          <p className="text-xs text-slate-500">HCP history & details</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <FileText className="w-5 h-5 text-orange-600 mb-2" />
          <p className="text-xs font-medium text-slate-800">Summarize</p>
          <p className="text-xs text-slate-500">AI-generated summaries</p>
        </div>
      </div>
    </div>
  )
}

export default AIChat
