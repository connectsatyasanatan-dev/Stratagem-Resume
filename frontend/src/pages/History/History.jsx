import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Trash2, Eye, RotateCcw, Search, Calendar, 
  Building, Briefcase, Filter, ChevronUp, ChevronDown,
  Download, MoreHorizontal, FileText, CheckCircle, Clock
} from 'lucide-react'
import { optimizationsAPI } from '../../api/optimizations.api'
import { useUIStore } from '../../store/uiStore'
import Button from '../../components/ui/Button/Button'
import './History.css'

const History = () => {
  const { showSuccess, showError } = useUIStore()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['optimizations', page],
    queryFn: () => optimizationsAPI.list(page, 10),
  })

  const deleteMutation = useMutation({
    mutationFn: optimizationsAPI.delete,
    onSuccess: () => {
      showSuccess('Archived optimization history')
      queryClient.invalidateQueries(['optimizations'])
    },
    onError: () => showError('Failed to remove history item'),
  })

  const optimizations = data?.optimizations || []
  const filtered = optimizations.filter(opt =>
    opt.job_title?.toLowerCase().includes(search.toLowerCase()) ||
    opt.company_name?.toLowerCase().includes(search.toLowerCase())
  )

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
        <div className="history-filters">
           <Button variant="secondary" size="sm">
             <Filter size={14} /> Filters
           </Button>
        </div>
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
                  {[...Array(5)].map((_, i) => <div key={i} className="skeleton-row" />)}
                </div>
              </div>
            ) : filtered.length === 0 ? (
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
                {filtered.map((opt, i) => (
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
                          {opt.company_name?.[0] || <Building size={16} />}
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
                          <div className="viz-fill" style={{ width: `${opt.match_score}%`, background: getScoreColor(opt.match_score) }} />
                        </div>
                        <span className="score-val" style={{ color: getScoreColor(opt.match_score) }}>{Math.round(opt.match_score)}%</span>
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
                        <button className="row-btn" title="View Details">
                          <Eye size={16} />
                        </button>
                        <button className="row-btn" title="Download Resume">
                          <Download size={16} />
                        </button>
                        <button className="row-btn text-danger" title="Delete Permanent" onClick={() => deleteMutation.mutate(opt.id)}>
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
    </motion.div>
  )
}

export default History