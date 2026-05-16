import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, Bell, Search, ChevronRight } from 'lucide-react'
import { useUIStore } from '../../../store/uiStore'
import { useAuthStore } from '../../../store/authStore'
import './TopNav.css'

const PAGE_META = {
  '/dashboard': { title: 'Dashboard',  sub: 'Overview'         },
  '/resume':    { title: 'My Resume',  sub: 'Documents'        },
  '/optimize':  { title: 'Optimize',   sub: 'AI Tools'         },
  '/history':   { title: 'History',    sub: 'Activity'         },
  '/settings':  { title: 'Settings',   sub: 'Preferences'      },
}

const TopNav = () => {
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const { user } = useAuthStore()
  const location = useLocation()
  const [searchFocus, setSearchFocus] = useState(false)

  const meta   = PAGE_META[location.pathname] || { title: 'Stratagem AI', sub: 'Platform' }
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <header className={`topnav ${sidebarOpen ? 'topnav--shifted' : ''}`} role="banner">

      {/* ── Left: Toggle + Breadcrumb ───────────── */}
      <div className="tn-left">
        <button
          className={`tn-toggle ${sidebarOpen ? 'tn-toggle--open' : ''}`}
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={sidebarOpen}
        >
          {/* Animated hamburger bars */}
          <span className="tn-bar tn-bar--top"    aria-hidden="true" />
          <span className="tn-bar tn-bar--mid"    aria-hidden="true" />
          <span className="tn-bar tn-bar--bot"    aria-hidden="true" />
        </button>

        <nav className="tn-breadcrumb" aria-label="Page location">
          <span className="tn-bc-sub">{meta.sub}</span>
          <ChevronRight size={12} className="tn-bc-sep" aria-hidden="true" />
          <span className="tn-bc-title">{meta.title}</span>
        </nav>
      </div>

      {/* ── Centre: Search ────────────────────────── */}
      <div className={`tn-search ${searchFocus ? 'tn-search--focused' : ''}`}>
        <Search size={13} className="tn-search-icon" aria-hidden="true" />
        <input
          type="search"
          placeholder="Search anything..."
          className="tn-search-input"
          onFocus={() => setSearchFocus(true)}
          onBlur={() => setSearchFocus(false)}
          aria-label="Search"
        />
        <kbd className="tn-search-kbd">⌘K</kbd>
      </div>

      {/* ── Right: Actions + User ─────────────────── */}
      <div className="tn-right">
        <button className="tn-icon-btn" aria-label="Notifications">
          <Bell size={16} strokeWidth={1.8} aria-hidden="true" />
          <span className="tn-notif-dot" aria-hidden="true" />
        </button>

        <div className="tn-divider" aria-hidden="true" />

        <div className="tn-user-chip" role="button" tabIndex={0} aria-label="User menu">
          <div className="tn-avatar" aria-hidden="true">{initials}</div>
          <div className="tn-user-meta">
            <span className="tn-user-name">{user?.full_name?.split(' ')[0] ?? 'User'}</span>
            <span className="tn-user-role">Pro Plan</span>
          </div>
        </div>
      </div>

    </header>
  )
}

export default TopNav