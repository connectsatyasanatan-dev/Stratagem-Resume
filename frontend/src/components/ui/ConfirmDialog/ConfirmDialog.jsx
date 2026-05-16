import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import Button from '../Button/Button'
import './ConfirmDialog.css'

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', isDanger = false }) => {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="confirm-overlay" onClick={onClose}>
        <motion.div 
          className="confirm-modal"
          onClick={e => e.stopPropagation()}
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="confirm-header">
            <div className={`confirm-icon ${isDanger ? 'icon-danger' : 'icon-warning'}`}>
              <AlertTriangle size={20} />
            </div>
            <button className="confirm-close" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
          
          <div className="confirm-body">
            <h3 className="confirm-title">{title}</h3>
            <p className="confirm-message">{message}</p>
          </div>

          <div className="confirm-footer">
            <Button variant="secondary" onClick={onClose}>
              {cancelText}
            </Button>
            <Button variant={isDanger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose(); }}>
              {confirmText}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default ConfirmDialog
