import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Zap, CheckCircle, Loader2, Eye, Target, 
  AlertCircle, Sparkles, Download, FileText, 
  Rocket, Briefcase, Building, ChevronRight
} from 'lucide-react'
import { optimizationsAPI } from '../../api/optimizations.api'
import { resumesAPI } from '../../api/resumes.api'
import { useUIStore } from '../../store/uiStore'
import Button from '../../components/ui/Button/Button'
import Input from '../../components/ui/Input/Input'
import ResumePreviewModal from '../../components/resume/ResumePreviewModal/ResumePreviewModal'
import './Optimize.css'

const schema = z.object({
  job_title: z.string().min(2, 'Job title required'),
  company_name: z.string().optional(),
  job_description: z.string().min(50, 'Job description must be at least 50 characters'),
})

/* ── Score Ring (Upgraded for consistency) ── */
const ScoreRing = ({ score, size = 90 }) => {
  const r = (size / 2) - 6
  const circ = 2 * Math.PI * r
  const color = score >= 80 ? '#00e5b0' : score >= 60 ? '#ff9547' : '#ff5577'
  const dash = (score / 100) * circ
  
  return (
    <div className="ring-container" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <motion.circle 
          cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ filter: `drop-shadow(0 0 8px ${color}55)` }}
        />
      </svg>
      <div className="ring-content">
        <span className="ring-score" style={{ color }}>{Math.round(score)}%</span>
        <span className="ring-label">MATCH</span>
      </div>
    </div>
  )
}

const STEPS = [
  { key: 'analyzing', label: 'Analyzing JD' },
  { key: 'matching', label: 'Skill Gap Analysis' },
  { key: 'rewriting', label: 'AI Optimization' },
  { key: 'validating', label: 'ATS Validation' },
]

const Optimize = () => {
  const { showError, showSuccess } = useUIStore()
  const [optimizationId, setOptimizationId] = useState(null)
  const [result, setResult]                 = useState(null)
  const [polling, setPolling]               = useState(false)
  const [progress, setProgress]             = useState({ percent: 0, message: '' })
  const [previewOpen, setPreviewOpen]       = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const { data: resumeData } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesAPI.list(),
  })
  const resume = resumeData?.resumes?.[0]

  const startMutation = useMutation({
    mutationFn: optimizationsAPI.create,
    onSuccess: (data) => {
      setOptimizationId(data.optimization_id)
      setPolling(true)
    },
    onError: (err) => showError(err.response?.data?.detail || 'Failed to start optimization'),
  })

  useEffect(() => {
    if (!polling || !optimizationId) return
    const interval = setInterval(async () => {
      try {
        const status = await optimizationsAPI.getStatus(optimizationId)
        setProgress({ percent: status.progress_percent, message: status.progress_message })
        if (status.status === 'completed') {
          setPolling(false)
          setResult(status.result)
          showSuccess('Resume optimized successfully!')
          clearInterval(interval)
        } else if (status.status === 'failed') {
          setPolling(false)
          showError('AI was unable to process this request.')
          clearInterval(interval)
        }
      } catch { setPolling(false); clearInterval(interval); }
    }, 2000)
    return () => clearInterval(interval)
  }, [polling, optimizationId])

  const onSubmit = (data) => {
    if (!resume) {
      showError('Please set up your Base Resume first.')
      return
    }
    setResult(null)
    setProgress({ percent: 0, message: 'Waking up AI...' })
    startMutation.mutate({ ...data, base_resume_id: resume.id })
  }

  return (
    <div className="optimize-page">
      <motion.div 
        className="page-header"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="page-title">AI Optimization</h1>
        <p className="page-subtitle">Tailor your resume precisely for any job description in seconds.</p>
      </motion.div>

      {!resume && (
        <motion.div 
          className="warning-banner"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <AlertCircle size={18} />
          <span>You need a Base Resume to continue. <Link to="/resume">Set it up here</Link></span>
        </motion.div>
      )}

      <div className="optimize-layout">
        {/* Left: Input */}
        <div className="optimize-form-col">
          <motion.div 
            className="optimize-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card-header-row">
              <Sparkles size={18} className="icon-blue" />
              <h2 className="card-title">Target Job Details</h2>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="optimize-form">
              <div className="form-row">
                <Input 
                  label="Target Job Title" 
                  placeholder="e.g. Senior Product Designer"
                  error={errors.job_title?.message} 
                  {...register('job_title')} 
                />
                <Input 
                  label="Company Name" 
                  placeholder="e.g. Acme Corp"
                  {...register('company_name')} 
                />
              </div>

              <div className="form-group">
                <label className="label">Job Description</label>
                <div className="textarea-wrap">
                  <textarea 
                    className={`textarea jd-textarea ${errors.job_description ? 'error' : ''}`}
                    rows={12}
                    placeholder="Paste the requirements, responsibilities, and skills listed in the job post..."
                    {...register('job_description')} 
                  />
                  <div className="textarea-glow" />
                </div>
                {errors.job_description && <p className="error-message">{errors.job_description.message}</p>}
              </div>

              <Button 
                type="submit" 
                variant="primary" 
                size="lg"
                loading={startMutation.isPending || polling}
                disabled={!resume} 
                className="optimize-btn"
              >
                <Rocket size={18} />
                {polling ? 'AI is working...' : 'Optimize Now'}
              </Button>
            </form>
          </motion.div>
        </div>

        {/* Right: Steps & Results */}
        <div className="optimize-result-col">
          <AnimatePresence mode="wait">
            {(polling || startMutation.isPending) ? (
              <motion.div 
                key="loading"
                className="progress-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <div className="processing-header">
                  <Loader2 className="processing-spinner" />
                  <div>
                    <h2 className="card-title">Tailoring your profile...</h2>
                    <p className="progress-status">{progress.message}</p>
                  </div>
                </div>

                <div className="progress-track">
                  <motion.div 
                    className="progress-fill" 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress.percent}%` }}
                  />
                </div>

                <div className="progress-steps-grid">
                  {STEPS.map((s, i) => {
                    const stepPct = (i + 1) * 25
                    const active = progress.percent > stepPct - 25 && progress.percent <= stepPct
                    const done = progress.percent > stepPct
                    return (
                      <div key={s.key} className={`step-item ${done ? 'done' : active ? 'active' : ''}`}>
                        <div className="step-check">
                          {done ? <CheckCircle size={14} /> : <div className="step-dot" />}
                        </div>
                        <span>{s.label}</span>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            ) : result ? (
              <motion.div 
                key="result"
                className="result-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="result-main-header">
                  <div>
                    <div className="result-badge">Optimization Success</div>
                    <h2 className="result-title">{result.job_title}</h2>
                    <p className="result-company">Matched for {result.company_name || 'Target Company'}</p>
                  </div>
                  <ScoreRing score={result.match_score || 0} />
                </div>

                <div className="result-stats-row">
                  <div className="res-stat">
                    <span className="res-stat-val">{result.matching_keywords?.length || 0}</span>
                    <span className="res-stat-label">Matched Keywords</span>
                  </div>
                  <div className="res-stat">
                    <span className="res-stat-val val-warn">{result.missing_skills?.length || 0}</span>
                    <span className="res-stat-label">Gaps Identified</span>
                  </div>
                </div>

                <div className="result-section">
                  <div className="res-section-head">
                    <Target size={14} /> <span>Keyword Analysis</span>
                  </div>
                  <div className="keyword-group">
                    {result.matching_keywords?.slice(0, 8).map((kw, i) => (
                      <span key={i} className="kw-tag kw-match">{kw}</span>
                    ))}
                    {result.missing_skills?.slice(0, 5).map((kw, i) => (
                      <span key={i} className="kw-tag kw-missing">{kw}</span>
                    ))}
                  </div>
                </div>

                <div className="result-section">
                  <div className="res-section-head">
                    <FileText size={14} /> <span>Optimized Summary Preview</span>
                  </div>
                  <p className="summary-preview">
                    {result.optimized_resume_data?.professional_summary}
                  </p>
                </div>

                <Button variant="primary" size="lg" className="download-cta" onClick={() => setPreviewOpen(true)}>
                  <Eye size={18} /> Review & Download
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                className="empty-optimize-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="empty-visual">
                  <Rocket size={40} />
                  <div className="visual-rings" />
                </div>
                <h3>Ready to fly?</h3>
                <p>Submit a job description to see how well you match and get an AI-tailored resume.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ResumePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        resumeData={result?.optimized_resume_data}
        jobTitle={result?.job_title}
        companyName={result?.company_name}
      />
    </div>
  )
}

export default Optimize