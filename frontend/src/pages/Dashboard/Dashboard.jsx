import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Zap, FileText, Clock, TrendingUp, Plus, Target,
  BarChart2, CheckCircle, AlertCircle, Upload, Sparkles,
  Award, Activity, ArrowUpRight, Download, Eye,
  ChevronRight, Star, Rocket, Shield, LayoutDashboard
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import './Dashboard.css'

/* ── helpers ── */
const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

/* ── animated counter ── */
function useCounter(target, duration = 1200) {
  const [val, setVal] = useState(0)
  const frame = useRef(null)
  useEffect(() => {
    const numTarget = parseFloat(String(target).replace('%', ''))
    const isPercent = String(target).includes('%')
    let start = null
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 4)
      const current = Math.round(ease * numTarget)
      setVal(isPercent ? `${current}%` : current)
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target, duration])
  return val
}

/* ── score ring ── */
const ScoreRing = ({ score, size = 64 }) => {
  const r = (size / 2) - 5
  const circ = 2 * Math.PI * r
  const [animated, setAnimated] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 300)
    return () => clearTimeout(t)
  }, [score])
  const dash = (animated / 100) * circ
  const color = score >= 80 ? '#00e5b0' : score >= 60 ? '#ff9547' : '#ff5577'
  return (
    <div className="ring-container" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="4.5"
          stroke="rgba(255,255,255,0.06)" />
        <circle cx={size/2} cy={size/2} r={r} fill="none" strokeWidth="4.5"
          stroke={color}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)', filter: `drop-shadow(0 0 6px ${color}44)` }}
        />
      </svg>
      <span className="ring-text" style={{ color, fontSize: size < 60 ? 11 : 13 }}>{score}%</span>
    </div>
  )
}

/* ── stat card ── */
const StatCard = ({ label, value, icon: Icon, accent, delta, delay = 0 }) => {
  const counted = useCounter(value, 1500)
  return (
    <motion.div 
      className={`stat-card accent-${accent}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.001, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="stat-glow" />
      <div className="stat-top">
        <div className={`stat-icon-box icon-${accent}`}>
          <Icon size={16} />
        </div>
        <span className="stat-badge">{delta}</span>
      </div>
      <div className="stat-number">{counted}</div>
      <div className="stat-label">{label}</div>
    </motion.div>
  )
}

/* ── data ── */
const STATS = [
  { label: 'Total Optimizations', value: 12,    accent: 'blue',   icon: Zap,       delta: '↑ 3 this week',    delay: 100 },
  { label: 'Average Match Score',  value: '78%', accent: 'teal',   icon: Target,    delta: '↑ 5% vs last mo',  delay: 200 },
  { label: 'Best Score Achieved',  value: '94%', accent: 'purple', icon: Award,     delta: 'Google · SWE',     delay: 300 },
  { label: 'Optimizations Used',   value: 4,     accent: 'amber',  icon: Activity,  delta: '1 left this month',delay: 400 },
]

const RECENT = [
  { id: 1, company: 'Google',    role: 'Software Engineer',  score: 89, date: '2 hours ago',  color: '#4285F4' },
  { id: 2, company: 'Microsoft', role: 'Product Manager',    score: 76, date: '1 day ago',    color: '#00A4EF' },
  { id: 3, company: 'Amazon',    role: 'Data Scientist',     score: 82, date: '3 days ago',   color: '#FF9900' },
  { id: 4, company: 'Meta',      role: 'Frontend Engineer',  score: 91, date: '5 days ago',   color: '#1877F2' },
]

/* ── main ── */
export default function Dashboard() {
  const { user } = useAuthStore()
  const monthlyUsed = 4
  const monthlyLimit = 5
  const usedPct = (monthlyUsed / monthlyLimit) * 100
  const hasResume = true

  return (
    <motion.div 
      className="db"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* ══ HERO HEADER ══ */}
      <motion.div 
        className="db-hero"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="db-hero-bg" />
        <div className="db-hero-inner">
          <div className="db-eyebrow">
            <LayoutDashboard size={12} strokeWidth={2.5} />
            Overview
          </div>
          <h1 className="db-title">
            {getGreeting()},&nbsp;
            <span className="db-name-gradient">
              {user?.full_name?.split(' ')[0] ?? 'Explorer'}
            </span>
            &nbsp;👋
          </h1>
          <p className="db-subtitle">
            Welcome to your AI-powered career command center. Let's get you that dream job.
          </p>
        </div>
        <Link to="/optimize" className="db-hero-cta">
          <Rocket size={15} strokeWidth={2.5} />
          Start New Optimization
          <ArrowUpRight size={14} />
        </Link>
      </motion.div>

      {/* ══ STAT CARDS ══ */}
      <div className="db-stats">
        {STATS.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* ══ MAIN GRID ══ */}
      <div className="db-grid">

        {/* ── Recent Optimizations ── */}
        <motion.div 
          className="db-panel db-panel--large"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="db-panel-head">
            <div className="db-panel-title-group">
              <Clock size={15} className="db-panel-icon" />
              <h2 className="db-panel-title">Recent Optimizations</h2>
            </div>
            <Link to="/history" className="db-link-subtle">
              View all <ChevronRight size={13} />
            </Link>
          </div>

          <div className="db-opt-list">
            <div className="db-opt-header">
              <span>Company & Role</span>
              <span className="col-score">ATS Score</span>
              <span className="col-date">Date</span>
              <span className="col-act">Actions</span>
            </div>
            <AnimatePresence>
              {RECENT.map((opt, i) => (
                <motion.div
                  key={opt.id}
                  className="db-opt-row"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + (i * 0.08) }}
                >
                  <div className="db-opt-company">
                    <div
                      className="db-opt-avatar"
                      style={{ background: `${opt.color}22`, color: opt.color, borderColor: `${opt.color}44` }}
                    >
                      {opt.company[0]}
                    </div>
                    <div>
                      <div className="db-opt-role">{opt.role}</div>
                      <div className="db-opt-name">{opt.company}</div>
                    </div>
                  </div>
                  <div className="col-score">
                    <ScoreRing score={opt.score} size={50} />
                  </div>
                  <div className="col-date db-opt-date">{opt.date}</div>
                  <div className="col-act db-opt-actions">
                    <button className="db-action-btn" title="Preview">
                      <Eye size={14} />
                    </button>
                    <button className="db-action-btn" title="Download">
                      <Download size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* ── Right column ── */}
        <motion.div 
          className="db-side"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Quick Actions */}
          <div className="db-panel">
            <div className="db-panel-head">
              <div className="db-panel-title-group">
                <Zap size={15} className="db-panel-icon" />
                <h2 className="db-panel-title">Quick Actions</h2>
              </div>
            </div>
            <div className="db-actions">
              {[
                { to: '/optimize', icon: Rocket,   label: 'Optimize Resume',     desc: 'Paste a JD, get a tailored CV',        accent: 'blue',   primary: true  },
                { to: '/resume',   icon: FileText,  label: 'Edit Base Resume',    desc: 'Update your master resume',            accent: 'teal'                 },
                { to: '/history',  icon: BarChart2, label: 'Browse History',      desc: 'Download past optimized CVs',          accent: 'purple'               },
              ].map((a) => (
                <Link key={a.to} to={a.to} className={`db-qa ${a.primary ? 'db-qa--primary' : ''}`}>
                  <div className={`db-qa-icon qa-icon-${a.accent}`}>
                    <a.icon size={16} />
                  </div>
                  <div className="db-qa-body">
                    <span className="db-qa-label">{a.label}</span>
                    <span className="db-qa-desc">{a.desc}</span>
                  </div>
                  <ArrowUpRight size={14} className="db-qa-arrow" />
                </Link>
              ))}
            </div>
          </div>

          {/* Usage & Status */}
          <div className="db-panel db-panel--status">
            <div className="db-panel-head">
              <div className="db-panel-title-group">
                <Shield size={15} className="db-panel-icon" />
                <h2 className="db-panel-title">Account Status</h2>
              </div>
              <span className="db-free-badge">FREE</span>
            </div>

            <div className={`db-readiness ${hasResume ? 'db-readiness--ok' : 'db-readiness--warn'}`}>
              {hasResume
                ? <><CheckCircle size={15} /><span>Base resume ready</span></>
                : <><AlertCircle size={15} /><span>No base resume</span></>
              }
            </div>

            <div className="db-usage">
              <div className="db-usage-meta">
                <span>Monthly Usage</span>
                <span className="db-usage-count">
                  <strong>{monthlyUsed}</strong> / {monthlyLimit}
                </span>
              </div>
              <div className="db-usage-track">
                <div
                  className={`db-usage-fill ${usedPct >= 80 ? 'fill-warn' : ''}`}
                  style={{ width: `${usedPct}%` }}
                />
              </div>
            </div>

            <div className="db-upgrade">
              <div className="db-upgrade-left">
                <div className="db-upgrade-glow" />
                <Star size={14} className="db-star" />
                <div>
                  <div className="db-upgrade-title">Upgrade to Pro</div>
                  <div className="db-upgrade-sub">Unlock unlimited potential</div>
                </div>
              </div>
              <button className="db-upgrade-btn">Upgrade</button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ══ TIPS ══ */}
      <motion.div 
        className="db-tips"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
      >
        <div className="db-tips-header">
          <Sparkles size={14} className="db-tips-icon" />
          <span>Pro Tips for Success</span>
        </div>
        <div className="db-tips-grid">
          {[
            { icon: Target,    title: 'Tailor Every Resume',    body: 'Optimization increases callback rates by up to 40%.' },
            { icon: BarChart2, title: 'Lead With Metrics',      body: 'Quantify your impact. Numbers tell a stronger story.' },
            { icon: Zap,       title: 'Mirror ATS Keywords',    body: 'ATS systems scan for exact phrasing from descriptions.' },
          ].map((t, i) => (
            <div key={i} className="db-tip">
              <div className="db-tip-iconbox"><t.icon size={16} /></div>
              <div>
                <div className="db-tip-title">{t.title}</div>
                <div className="db-tip-body">{t.body}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}