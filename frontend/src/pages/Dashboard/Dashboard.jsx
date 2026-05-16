import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import {
  Zap, FileText, Clock, TrendingUp, Target,
  BarChart2, CheckCircle, AlertCircle, Sparkles,
  Award, Activity, ArrowUpRight, Download, Eye,
  ChevronRight, Rocket, LayoutDashboard, Timer
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { optimizationsAPI } from '../../api/optimizations.api'
import { resumesAPI } from '../../api/resumes.api'
import { usersAPI } from '../../api/users.api'
import ResumePreviewModal from '../../components/resume/ResumePreviewModal/ResumePreviewModal'
import './Dashboard.css'

/* ─── helpers ─────────────────────────────────────────── */
const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

/* Deterministic color from company name */
const getCompanyColor = (name = '') => {
  const palette = ['#4285F4','#00A4EF','#FF9900','#1877F2','#6366f1','#0EA5E9','#10B981','#F59E0B']
  let h = 0
  for (let i = 0; i < name.length; i++) h = (name.charCodeAt(i) + ((h << 5) - h)) >>> 0
  return palette[h % palette.length]
}

/* Relative time string */
const relativeTime = (dateStr) => {
  if (!dateStr) return '—'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  const hrs  = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 2)   return 'just now'
  if (mins < 60)  return `${mins} min ago`
  if (hrs < 24)   return `${hrs} hr ago`
  if (days < 7)   return `${days} days ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/* ─── animated counter ────────────────────────────────── */
function useCounter(target, duration = 1200) {
  const [val, setVal] = useState(0)
  const frame = useRef(null)
  useEffect(() => {
    const raw = String(target ?? '').replace('%', '').replace('—', '')
    const num  = parseFloat(raw)
    if (!raw || isNaN(num)) { setVal(target); return }
    const isPct = String(target).includes('%')
    let start = null
    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 4)
      setVal(isPct ? `${Math.round(ease * num)}%` : Math.round(ease * num))
      if (progress < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target, duration])
  return val
}

/* ─── score ring ──────────────────────────────────────── */
const ScoreRing = ({ score, size = 64 }) => {
  const r    = (size / 2) - 5
  const circ = 2 * Math.PI * r
  const [animated, setAnimated] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 300)
    return () => clearTimeout(t)
  }, [score])
  const dash  = (animated / 100) * circ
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
          style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(0.34,1.56,0.64,1)', filter: `drop-shadow(0 0 6px ${color}44)` }}
        />
      </svg>
      <span className="ring-text" style={{ color, fontSize: size < 60 ? 11 : 13 }}>{score}%</span>
    </div>
  )
}

/* ─── stat card ───────────────────────────────────────── */
const StatCard = ({ label, value, icon: Icon, accent, delta, delay = 0, loading }) => {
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
        <div className={`stat-icon-box icon-${accent}`}><Icon size={16} /></div>
        <span className="stat-badge">{delta}</span>
      </div>
      <div className="stat-number">
        {loading ? <span className="stat-skeleton" /> : counted || '—'}
      </div>
      <div className="stat-label">{label}</div>
    </motion.div>
  )
}

/* ─── Dashboard ───────────────────────────────────────── */
export default function Dashboard() {
  const { user } = useAuthStore()
  const [previewOpt, setPreviewOpt] = useState(null)

  /* ── real data ── */
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn:  usersAPI.getStats,
    staleTime: 30_000,
  })

  const { data: recentData, isLoading: recentLoading } = useQuery({
    queryKey: ['optimizations-recent'],
    queryFn:  () => optimizationsAPI.list(1, 5),
    staleTime: 15_000,
  })

  const { data: resumeData } = useQuery({
    queryKey: ['resumes'],
    queryFn:  resumesAPI.list,
    staleTime: 60_000,
  })

  const stats  = statsData || {}
  const recent = recentData?.optimizations?.filter(o => o.status === 'completed') || []
  const hasResume = (resumeData?.resumes?.length ?? 0) > 0

  /* ── derived stats ── */
  const STATS = [
    {
      label:  'Resumes Optimized',
      value:  statsLoading ? '—' : stats.total_optimizations ?? 0,
      accent: 'blue',
      icon:   Zap,
      delta:  'all time',
      delay:  100,
    },
    {
      label:  'Average Match Score',
      value:  statsLoading ? '—' : (stats.avg_match_score ? `${Math.round(stats.avg_match_score)}%` : '—'),
      accent: 'teal',
      icon:   Target,
      delta:  'ATS optimized',
      delay:  200,
    },
    {
      label:  'Best Score Achieved',
      value:  statsLoading ? '—' : (stats.best_match_score ? `${Math.round(stats.best_match_score)}%` : '—'),
      accent: 'purple',
      icon:   Award,
      delta:  'personal record',
      delay:  300,
    },
    {
      label:  'Avg AI Generation',
      value:  statsLoading ? '—' : (stats.avg_generation_seconds ? `${Math.round(stats.avg_generation_seconds)}s` : '—'),
      accent: 'amber',
      icon:   Timer,
      delta:  'per resume',
      delay:  400,
    },
  ]

  return (
    <motion.div
      className="db"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* ══ HERO ══ */}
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
            Dashboard
          </div>
          <h1 className="db-title">
            {getGreeting()},&nbsp;
            <span className="db-name-gradient">
              {user?.full_name?.split(' ')[0] ?? 'there'}
            </span>
            &nbsp;👋
          </h1>
          <p className="db-subtitle">
            Your AI-powered resume command center. Paste a job description, get a perfectly tailored resume.
          </p>
        </div>
        <Link to="/optimize" className="db-hero-cta">
          <Rocket size={15} strokeWidth={2.5} />
          Optimize a Resume
          <ArrowUpRight size={14} />
        </Link>
      </motion.div>

      {/* ══ STAT CARDS ══ */}
      <div className="db-stats">
        {STATS.map((s) => <StatCard key={s.label} {...s} loading={statsLoading} />)}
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

          {recentLoading ? (
            <div className="db-opt-list">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="db-opt-row db-opt-row--skeleton">
                  <div className="skeleton-line" style={{ width: '60%' }} />
                  <div className="skeleton-line" style={{ width: '40px' }} />
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="db-empty">
              <div className="db-empty-icon"><Rocket size={24} /></div>
              <div className="db-empty-text">No optimizations yet</div>
              <div className="db-empty-sub">Paste a job description and let the AI do the heavy lifting.</div>
              <Link to="/optimize" className="db-empty-cta">
                <Zap size={14} /> Start your first optimization
              </Link>
            </div>
          ) : (
            <div className="db-opt-list">
              <div className="db-opt-header">
                <span>Company &amp; Role</span>
                <span className="col-score">ATS Score</span>
                <span className="col-date">When</span>
                <span className="col-act">Actions</span>
              </div>
              <AnimatePresence>
                {recent.map((opt, i) => {
                  const color = getCompanyColor(opt.company_name || opt.job_title)
                  return (
                    <motion.div
                      key={opt.id}
                      className="db-opt-row"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + (i * 0.07) }}
                    >
                      <div className="db-opt-company">
                        <div
                          className="db-opt-avatar"
                          style={{ background: `${color}22`, color, borderColor: `${color}44` }}
                        >
                          {(opt.company_name || opt.job_title)?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="db-opt-role">{opt.job_title}</div>
                          <div className="db-opt-name">{opt.company_name || 'Target Company'}</div>
                        </div>
                      </div>

                      <div className="col-score">
                        <ScoreRing score={Math.round(opt.match_score || 0)} size={50} />
                      </div>

                      <div className="col-date db-opt-date">{relativeTime(opt.created_at)}</div>

                      <div className="col-act db-opt-actions">
                        <button
                          className="db-action-btn"
                          title="Preview & Download"
                          onClick={() => setPreviewOpt(opt)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className="db-action-btn"
                          title="Download Resume"
                          onClick={() => setPreviewOpt(opt)}
                        >
                          <Download size={14} />
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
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
                {
                  to:      '/optimize',
                  icon:    Rocket,
                  label:   'Optimize Resume',
                  desc:    'Paste a JD, get a tailored CV instantly',
                  accent:  'blue',
                  primary: true,
                },
                {
                  to:     '/resume',
                  icon:   FileText,
                  label:  'Edit Base Resume',
                  desc:   'Keep your master resume up to date',
                  accent: 'teal',
                },
                {
                  to:     '/history',
                  icon:   BarChart2,
                  label:  'View History',
                  desc:   'Browse and download past optimizations',
                  accent: 'purple',
                },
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

          {/* Setup Checklist */}
          <div className="db-panel">
            <div className="db-panel-head">
              <div className="db-panel-title-group">
                <CheckCircle size={15} className="db-panel-icon" />
                <h2 className="db-panel-title">Setup Checklist</h2>
              </div>
            </div>
            <div className="db-checklist">
              <div className={`db-check-item ${true ? 'check-ok' : ''}`}>
                <CheckCircle size={15} />
                <span>Account created</span>
              </div>
              <div className={`db-check-item ${hasResume ? 'check-ok' : 'check-warn'}`}>
                {hasResume
                  ? <CheckCircle size={15} />
                  : <AlertCircle size={15} />
                }
                <span>Base resume uploaded</span>
                {!hasResume && (
                  <Link to="/resume" className="db-check-cta">Set up →</Link>
                )}
              </div>
              <div className={`db-check-item ${stats.total_optimizations > 0 ? 'check-ok' : 'check-idle'}`}>
                {stats.total_optimizations > 0
                  ? <CheckCircle size={15} />
                  : <Rocket size={15} />
                }
                <span>First optimization run</span>
                {stats.total_optimizations === 0 && (
                  <Link to="/optimize" className="db-check-cta">Go →</Link>
                )}
              </div>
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
          <span>Tips for a Higher Score</span>
        </div>
        <div className="db-tips-grid">
          {[
            { icon: Target,    title: 'Tailor Every Resume',  body: 'Tailored resumes increase callback rates by up to 40%. Never send a generic one.' },
            { icon: BarChart2, title: 'Lead With Numbers',    body: "Quantify every bullet. \"Improved performance by 3×\" beats \"improved performance\" every time." },
            { icon: Zap,       title: 'Mirror ATS Keywords',  body: 'ATS systems scan for exact phrasing from the job post. Our AI does this automatically.' },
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

      {/* ══ PREVIEW MODAL ══ */}
      <ResumePreviewModal
        isOpen={!!previewOpt}
        onClose={() => setPreviewOpt(null)}
        resumeData={previewOpt?.optimized_resume_data}
        jobTitle={previewOpt?.job_title}
        companyName={previewOpt?.company_name}
      />
    </motion.div>
  )
}