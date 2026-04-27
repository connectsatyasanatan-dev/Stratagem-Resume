import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, Bell, Search, X } from 'lucide-react'
import { useUIStore } from '../../../store/uiStore'
import { useAuthStore } from '../../../store/authStore'
import './TopNav.css'

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/resume':    'My Resume',
  '/optimize':  'Optimize',
  '/history':   'History',
  '/settings':  'Settings',
}

const TopNav = () => {
  const { toggleSidebar } = useUIStore()
  const { user } = useAuthStore()
  const location = useLocation()
  const [searchFocus, setSearchFocus] = useState(false)
  const title = PAGE_TITLES[location.pathname] || 'Stratagem AI'

  return (
    <header className="topnav">
      <div className="tn-left">
        <button className="tn-toggle" onClick={toggleSidebar} aria-label="Toggle sidebar">
          <Menu size={18} strokeWidth={2} />
        </button>

        <div className="tn-breadcrumb">
          <span className="tn-page-title">{title}</span>
        </div>
      </div>

      <div className={`tn-search ${searchFocus ? 'tn-search--focused' : ''}`}>
        <Search size={14} className="tn-search-icon" />
        <input
          type="text"
          placeholder="Search..."
          className="tn-search-input"
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
        />
        <span className="tn-search-kbd">⌘K</span>
      </div>

      <div className="tn-right">
        <button className="tn-icon-btn" aria-label="Notifications">
          <Bell size={17} strokeWidth={2} />
          <span className="tn-notif-dot" />
        </button>
        <div className="tn-divider" />
        <div className="tn-user-chip">
          <div className="tn-avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() ?? '?'}
          </div>
          <span className="tn-user-name">{user?.full_name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  )
}

export default TopNav