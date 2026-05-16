import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Trash2, Eye, Search, Calendar, 
  Building, Download, FileText, CheckCircle, Clock
} from 'lucide-react'
import { optimizationsAPI } from '../../api/optimizations.api'
import { useUIStore } from '../../store/uiStore'
import Button from '../../components/ui/Button/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog/ConfirmDialog'
import ResumePreviewModal from '../../components/resume/ResumePreviewModal/ResumePreviewModal'
import './History.css'

const History = () => {
  const { showSuccess, showError } = useUIStore()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  
  // Modals state
  const [previewOpt, setPreviewOpt] = useState(null)
  const [deleteId, setDeleteId] = useState(null)

  // Debounce search input
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1) // reset page on search
    }, 400)
    return () => clearTimeout(handler)
  }, [search])

  const { data, isLoading } = useQuery({
    queryKey: ['optimizations', page, debouncedSearch],
    queryFn: () => optimizationsAPI.list(page, 10, debouncedSearch),
    keepPreviousData: true,
  })

  const deleteMutation = useMutation({
    mutationFn: optimizationsAPI.delete,
    onSuccess: () => {
      showSuccess('Archived optimization history')
      queryClient.invalidateQueries({ queryKey: ['optimizations'] })
      queryClient.invalidateQueries({ queryKey: ['user-stats'] })
      setDeleteId(null)
    },
    onError: () => showError('Failed to remove history item'),
  })

  const optimizations = data?.optimizations || []

  const getScoreColor = (score) => {
    if (!score) return '#5a7090'
    if (score >= 80) return '#00e5b0'
    if (score >= 60) return '#ff9547'
    return '#ff5577'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <motion.div 
      className="history-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Run History</h1>
          <p className="page-subtitle">Track your progress and access past resume versions.</p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="history-controls">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by company or role..."
            className="search-input" 
            value={search}
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        {/* Removed dead filter button for frictionless UX */}
      </div>

      {/* Table Container */}
      <div className="history-table-container">
        <div className="history-table">
          <div className="table-head">
            <div className="col-target">Target Context</div>
            <div className="col-match">Match Analysis</div>
            <div className="col-date">Optimized On</div>
            <div className="col-status">Status</div>
            <div className="col-actions"></div>
          </div>

          <div className="table-body">
            {isLoading ? (
              <div className="table-null-state">
                <div className="skeleton-rows">
                  {[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" style={{ height: '50px', background: 'rgba(255,255,255,0.02)', margin: '8px 0', borderRadius: '8px' }} />)}
                </div>
              </div>
            ) : optimizations.length === 0 ? (
              <div className="table-null-state">
                <div className="null-visual">
                  <FileText size={32} />
                </div>
                <h3>No results found</h3>
                <p>Try adjusting your search or start your first optimization.</p>
                <Button variant="primary" size="sm" onClick={() => window.location.href='/optimize'}>Optimize Now</Button>
              </div>
            ) : (
              <AnimatePresence>
                {optimizations.map((opt, i) => (
                  <motion.div 
                    key={opt.id} 
                    className="table-row"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <div className="col-target">
                      <div className="target-item">
                        <div className="target-avatar" style={{ background: `linear-gradient(135deg, ${getScoreColor(opt.match_score)}22, ${getScoreColor(opt.match_score)}08)` }}>
                          {opt.company_name?.[0]?.toUpperCase() || <Building size={16} />}
                        </div>
                        <div className="target-info">
                          <span className="info-role">{opt.job_title}</span>
                          <span className="info-company">{opt.company_name || 'Generic Target'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="col-match">
                      <div className="score-group">
                        <div className="score-viz">
                          <div className="viz-track" />
                          <div className="viz-fill" style={{ width: `${opt.match_score || 0}%`, background: getScoreColor(opt.match_score) }} />
                        </div>
                        <span className="score-val" style={{ color: getScoreColor(opt.match_score) }}>{Math.round(opt.match_score || 0)}%</span>
                      </div>
                    </div>

                    <div className="col-date">
                      <div className="date-item">
                        <Calendar size={14} />
                        <span>{formatDate(opt.created_at)}</span>
                      </div>
                    </div>

                    <div className="col-status">
                      <div className={`status-pill ${opt.status}`}>
                        {opt.status === 'completed' ? <CheckCircle size={12} /> : <Clock size={12} />}
                        {opt.status}
                      </div>
                    </div>

                    <div className="col-actions">
                      <div className="row-actions">
                        <button className="row-btn" title="Preview Details" onClick={() => setPreviewOpt(opt)}>
                          <Eye size={16} />
                        </button>
                        <button className="row-btn" title="Download Resume" onClick={() => setPreviewOpt(opt)}>
                          <Download size={16} />
                        </button>
                        <button className="row-btn text-danger" title="Delete Permanent" onClick={() => setDeleteId(opt.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {/* Pagination */}
      {!isLoading && data?.total > 10 && (
        <div className="pagination">
          <Button variant="secondary" size="sm" disabled={page === 1}
            onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="page-info"><strong>{page}</strong> / {Math.ceil(data.total / 10)}</span>
          <Button variant="secondary" size="sm" disabled={page >= Math.ceil(data.total / 10)}
            onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      {/* Modals */}
      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete History Record?"
        message="This will permanently remove this optimized resume from your history. You cannot undo this action."
        confirmText="Delete"
        isDanger={true}
      />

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

export default History