import React, { useEffect } from 'react'
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { useUIStore } from '../../../store/uiStore'
import './Toast.css'

const ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const ToastItem = ({ toast }) => {
  const { removeToast } = useUIStore()
  const Icon = ICONS[toast.type] || Info

  return (
    <div className={`toast toast-${toast.type}`}>
      <Icon size={18} className="toast-icon" />
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={() => removeToast(toast.id)}>
        <X size={14} />
      </button>
    </div>
  )
}

const ToastContainer = () => {
  const { toasts } = useUIStore()
  if (!toasts.length) return null

  return (
    <div className="toast-container">
      {toasts.map(toast => <ToastItem key={toast.id} toast={toast} />)}
    </div>
  )
}

export default ToastContainer