import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, Lock, Bell, CreditCard, Shield, 
  Trash2, Mail, ExternalLink, Moon, Eye, 
  Settings as SettingsIcon, AlertTriangle, Check
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import apiClient from '../../api/client'
import Button from '../../components/ui/Button/Button'
import Input from '../../components/ui/Input/Input'
import './Settings.css'

const TABS = [
  { id: 'account',  label: 'Account',   icon: User },
  { id: 'security', label: 'Security',  icon: Lock },
  { id: 'billing',  label: 'Billing',   icon: CreditCard, disabled: true },
]

const Settings = () => {
  const [activeTab, setActiveTab] = useState('account')
  const { user, setUser, logout } = useAuthStore()
  const { showSuccess, showError } = useUIStore()

  const { register: regAccount, handleSubmit: handleAccount, formState: { errors: accErrors, isDirty: accDirty } } = useForm({
    defaultValues: { full_name: user?.full_name || '', email: user?.email || '' }
  })

  const { register: regPwd, handleSubmit: handlePwd, reset: resetPwd, formState: { errors: pwdErrors } } = useForm()

  const updateMutation = useMutation({
    mutationFn: (data) => apiClient.put('/users/me', data).then(r => r.data),
    onSuccess: (data) => { 
      setUser(data); 
      showSuccess('Profile preferences updated.');
    },
    onError: (err) => showError(err.response?.data?.detail || 'Update failed'),
  })

  const passwordMutation = useMutation({
    mutationFn: (data) => apiClient.post('/users/change-password', data).then(r => r.data),
    onSuccess: () => { 
      showSuccess('Security credentials updated.'); 
      resetPwd();
    },
    onError: (err) => showError(err.response?.data?.detail || 'Security update failed'),
  })

  return (
    <motion.div 
      className="settings-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="page-header">
        <div>
          <h1 className="page-title">Personal Preferences</h1>
          <p className="page-subtitle">Manage your identity, security, and account access.</p>
        </div>
      </div>

      <div className="settings-layout">
        {/* Sidebar Tabs */}
        <div className="settings-sidebar">
          <div className="sidebar-group">
            {TABS.map(tab => {
              const Icon = tab.icon
              return (
                <button key={tab.id}
                  disabled={tab.disabled}
                  className={`sidebar-btn ${activeTab === tab.id ? 'active' : ''} ${tab.disabled ? 'disabled' : ''}`}
                  onClick={() => setActiveTab(tab.id)}>
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  {tab.id === 'account' && <div className="active-dot" />}
                </button>
              )
            })}
          </div>
          
          <div className="sidebar-divider" />
          
          <div className="sidebar-info-card">
            <SettingsIcon size={14} />
            <span>Advanced settings are currently managed by the administrator.</span>
          </div>
        </div>

        {/* Content Area */}
        <div className="settings-main">
          <AnimatePresence mode="wait">
            {activeTab === 'account' && (
              <motion.div 
                key="account"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="section-card"
              >
                <div className="section-head">
                  <User size={20} className="icon-blue" />
                  <div>
                    <h3>Public Profile</h3>
                    <p>Information used back in your optimized resumes.</p>
                  </div>
                </div>

                <form onSubmit={handleAccount(data => updateMutation.mutate(data))} className="section-form">
                  <div className="form-grid">
                    <Input 
                      label="Full Identity" 
                      placeholder="Display name"
                      error={accErrors.full_name?.message} 
                      {...regAccount('full_name')} 
                    />
                    <Input 
                      label="Primary Email" 
                      type="email" 
                      placeholder="your@email.com"
                      error={accErrors.email?.message} 
                      {...regAccount('email')} 
                    />
                  </div>
                  <div className="form-actions">
                    <Button type="submit" variant="primary" loading={updateMutation.isPending} disabled={!accDirty}>
                      Update Profile
                    </Button>
                  </div>
                </form>

                <div className="danger-zone">
                  <div className="danger-head">
                    <AlertTriangle size={18} />
                    <div>
                      <h4>Terminate Account</h4>
                      <p>Permanently remove your data and access to all resume versions.</p>
                    </div>
                  </div>
                  <Button variant="ghost" className="danger-btn" onClick={() => { if (window.confirm('Archive entire account?')) logout() }}>
                    <Trash2 size={16} /> Delete Forever
                  </Button>
                </div>
              </motion.div>
            )}

            {activeTab === 'security' && (
              <motion.div 
                key="security"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="section-card"
              >
                <div className="section-head">
                  <Shield size={20} className="icon-teal" />
                  <div>
                    <h3>Shield & Privacy</h3>
                    <p>Manage how you authenticate and secure your account.</p>
                  </div>
                </div>

                <form onSubmit={handlePwd(data => passwordMutation.mutate(data))} className="section-form">
                  <div className="form-stack">
                    <Input 
                      label="Current Password" 
                      type="password"
                      error={pwdErrors.current_password?.message}
                      {...regPwd('current_password', { required: 'Password required' })} 
                    />
                    <div className="form-divider" />
                    <Input 
                      label="New Access Key" 
                      type="password"
                      error={pwdErrors.new_password?.message}
                      {...regPwd('new_password', { 
                        required: 'Choose a new password', 
                        minLength: { value: 8, message: 'Must be at least 8 characters' } 
                      })} 
                    />
                  </div>
                  <div className="form-actions">
                    <Button type="submit" variant="primary" loading={passwordMutation.isPending}>
                      Rotate Credentials
                    </Button>
                  </div>
                </form>

                <div className="security-tips">
                  <div className="tip-item">
                    <Check size={14} />
                    <span>Two-Factor Authentication is currently managed by OAuth providers.</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

export default Settings