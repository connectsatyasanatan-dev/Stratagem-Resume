import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Zap, Clock,
  Settings, LogOut
} from 'lucide-react'
import { useAuthStore } from '../../../store/authStore'
import { useUIStore } from '../../../store/uiStore'
import './Sidebar.css'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resume',    icon: FileText,         label: 'My Resume'  },
  { to: '/optimize',  icon: Zap,              label: 'Optimize'   },
  { to: '/history',   icon: Clock,            label: 'History'    },
  { to: '/settings',  icon: Settings,         label: 'Settings'   },
]

const Sidebar = () => {
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <>
      {/* Backdrop — closes sidebar on click (mobile/tablet) */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`} aria-label="Navigation sidebar">

        {/* ── Logo ─────────────────────────────────── */}
        <div className="sb-logo-wrap">
          <Link to="/dashboard" className="sb-logo" tabIndex={sidebarOpen ? 0 : -1}>
            <div className="sb-logo-icon-premium">
              <img src="/src/assets/logo.png" alt="Stratagem AI Logo" className="sb-brand-logo" />
            </div>
            <div className="sb-logo-text">
              <span className="sb-logo-brand">Stratagem</span>
              <span className="sb-logo-sub">AI Intelligence</span>
            </div>
          </Link>
        </div>

        {/* ── Navigation ───────────────────────────── */}
        <nav className="sb-nav" aria-label="Main navigation">
          <div className="sb-nav-label">Navigation</div>
          <ul className="sb-nav-list" role="list">
            {NAV.map(({ to, icon: Icon, label }) => {
              const active = location.pathname === to || location.pathname.startsWith(to + '/')
              return (
                <li key={to} role="listitem">
                  <Link
                    to={to}
                    className={`sb-nav-link${active ? ' sb-active' : ''}`}
                    tabIndex={sidebarOpen ? 0 : -1}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon
                      size={17}
                      strokeWidth={active ? 2.2 : 1.8}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                    {active && <div className="sb-active-dot" aria-hidden="true" />}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* ── Footer / User ─────────────────────────── */}
        <div className="sb-footer">
          <div className="sb-user" role="complementary" aria-label="User info">
            <div className="sb-avatar" aria-hidden="true">{initials}</div>
            <div className="sb-user-info">
              <div className="sb-user-name">{user?.full_name ?? 'User'}</div>
              <div className="sb-user-email">{user?.email ?? ''}</div>
            </div>
          </div>

          <button
            className="sb-logout"
            onClick={logout}
            title="Sign out"
            tabIndex={sidebarOpen ? 0 : -1}
            aria-label="Sign out"
          >
            <LogOut size={14} strokeWidth={2} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>
    </>
  )
}

export default Sidebar