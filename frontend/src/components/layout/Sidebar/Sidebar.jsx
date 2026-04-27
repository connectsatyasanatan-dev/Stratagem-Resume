import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Zap, Clock,
  Settings, LogOut, Cpu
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
  const { sidebarOpen } = useUIStore()

  if (!sidebarOpen) return null

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sb-logo-wrap">
        <Link to="/dashboard" className="sb-logo">
          <div className="sb-logo-icon-premium">
            <img src="/src/assets/logo.png" alt="Stratagem AI Logo" className="sb-brand-logo" />
          </div>
          <div className="sb-logo-text">
            <span className="sb-logo-brand">STRATAGEM</span>
            <span className="sb-logo-sub">AI INTELLIGENCE</span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="sb-nav">
        <div className="sb-nav-label">Menu</div>
        <ul className="sb-nav-list">
          {NAV.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to
            return (
              <li key={to}>
                <Link to={to} className={`sb-nav-link ${active ? 'sb-active' : ''}`}>
                  <Icon size={17} strokeWidth={active ? 2.5 : 2} />
                  <span>{label}</span>
                  {active && <div className="sb-active-dot" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="sb-footer">
        <div className="sb-user">
          <div className="sb-avatar">{initials}</div>
          <div className="sb-user-info">
            <div className="sb-user-name">{user?.full_name}</div>
            <div className="sb-user-email">{user?.email}</div>
          </div>
        </div>
        <button className="sb-logout" onClick={logout} title="Logout">
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar