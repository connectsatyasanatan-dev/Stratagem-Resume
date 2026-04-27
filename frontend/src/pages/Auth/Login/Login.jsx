import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { authAPI } from '../../../api/auth.api'
import { useAuthStore } from '../../../store/authStore'
import { useUIStore } from '../../../store/uiStore'
import Button from '../../../components/ui/Button/Button'
import Input from '../../../components/ui/Input/Input'
import './Login.css'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const Login = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const { showError, showSuccess } = useUIStore()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: localStorage.getItem('rememberedEmail') || '',
      password: '',
    },
  })

  useEffect(() => {
    // Add fade-in animation class
    const elements = document.querySelectorAll('.fade-in-up')
    elements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('visible')
      }, index * 100)
    })
  }, [])

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (data) => {
      setAuth(data)
      showSuccess('Welcome back!')
      navigate('/dashboard')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Login failed. Please check your credentials.'
      showError(message)
    },
  })

  const onSubmit = (data) => {
    if (rememberMe) {
      localStorage.setItem('rememberedEmail', data.email)
    } else {
      localStorage.removeItem('rememberedEmail')
    }
    loginMutation.mutate(data)
  }

  return (
    <div className="login-page">
      {/* Background Elements */}
      <div className="login-bg-layer1"></div>
      <div className="login-bg-layer2"></div>
      <div className="login-bg-layer3"></div>

      {/* Left Side - Branding */}
      <div className="login-branding">
        <Link to="/" className="login-logo">
          <div className="login-logo-img">
            <img src="/src/assets/logo.png" alt="Stratagem AI" />
          </div>
          <span>STRATAGEM AI</span>
        </Link>
        
        <div className="login-branding-content fade-in-up">
          <h2 className="branding-headline">
            Advanced Career<br />
            <span className="gradient-text">Logistics Engine</span>
          </h2>
          <p className="branding-description">
            The modern professional's stratagem for outperforming ATS algorithms and securing high-tier placements.
          </p>

          <div className="branding-stats">
            <div className="stat-item">
              <div className="stat-number">1,247</div>
              <div className="stat-label">Resumes Optimized</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">87%</div>
              <div className="stat-label">Avg ATS Score</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">&lt;2min</div>
              <div className="stat-label">Processing Time</div>
            </div>
          </div>

          <div className="branding-features">
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M16.667 5L7.5 14.167L3.333 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>AI-powered keyword optimization</span>
            </div>
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M16.667 5L7.5 14.167L3.333 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>ATS-compliant formatting</span>
            </div>
            <div className="feature-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M16.667 5L7.5 14.167L3.333 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Real-time match scoring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="login-form-section">
        <div className="login-container">
          <div className="login-header fade-in-up">
            <div className="welcome-badge">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 14A6 6 0 108 2a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 8V5M8 10.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Welcome Back
            </div>
            <h1 className="login-title">Sign in to your account</h1>
            <p className="login-subtitle">
              Continue optimizing your resumes and landing more interviews
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="login-form fade-in-up">
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3.333 5.833L10 10.833l6.667-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="2.5" y="4.167" width="15" height="11.667" rx="2" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  {...register('email')}
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <span className="error-message">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 13A6 6 0 107 1a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7 4v3M7 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {errors.email.message}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="3.333" y="8.333" width="13.333" height="8.333" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M5.833 8.333V5.833a4.167 4.167 0 118.334 0v2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  {...register('password')}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M2.5 10s2.5-5 7.5-5 7.5 5 7.5 5-2.5 5-7.5 5-7.5-5-7.5-5z" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M2.5 10s2.5-5 7.5-5 7.5 5 7.5 5-2.5 5-7.5 5-7.5-5-7.5-5z" stroke="currentColor" strokeWidth="1.5" />
                      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <span className="error-message">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 13A6 6 0 107 1a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7 4v3M7 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {errors.password.message}
                </span>
              )}
            </div>

            <div className="login-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="checkbox-input"
                />
                <span className="checkbox-custom"></span>
                <span className="checkbox-text">Remember me</span>
              </label>
              <Link to="/forgot-password" className="forgot-password-link">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loginMutation.isPending}
              className="login-button"
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </Button>

            <div className="divider">
              <span>or continue with</span>
            </div>

            <div className="social-login">
              <button type="button" className="social-button" disabled>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M18.17 8.37H10v3.63h4.62c-.4 2.02-2.02 3.63-4.62 3.63a5 5 0 110-10c1.24 0 2.36.46 3.23 1.21l2.67-2.67A8.63 8.63 0 0010 1.37a8.63 8.63 0 100 17.26c4.42 0 8.13-3.2 8.63-7.4.07-.54.1-1.08.1-1.63 0-.54-.03-1.08-.1-1.63-.07-.54-.2-1.08-.36-1.6z" fill="currentColor" />
                </svg>
                Google
              </button>
              <button type="button" className="social-button" disabled>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 1.67a8.33 8.33 0 00-2.63 16.23c.42.08.57-.18.57-.4v-1.4c-2.32.5-2.81-1.12-2.81-1.12-.38-.96-.93-1.22-.93-1.22-.76-.52.06-.51.06-.51.84.06 1.28.86 1.28.86.75 1.28 1.96.91 2.44.7.07-.54.29-.91.53-1.12-1.86-.21-3.81-.93-3.81-4.14 0-.91.33-1.66.86-2.24-.09-.21-.37-1.07.08-2.23 0 0 .7-.22 2.3.86a7.95 7.95 0 014.2 0c1.6-1.08 2.3-.86 2.3-.86.45 1.16.17 2.02.08 2.23.54.58.86 1.33.86 2.24 0 3.22-1.96 3.93-3.82 4.14.3.26.57.77.57 1.55v2.3c0 .22.15.48.58.4A8.33 8.33 0 0010 1.67z" fill="currentColor" />
                </svg>
                GitHub
              </button>
            </div>
          </form>

          <div className="login-footer fade-in-up">
            <p>
              Don't have an account?{' '}
              <Link to="/register" className="register-link">
                Sign up for free →
              </Link>
            </p>
          </div>

          <div className="login-help fade-in-up">
            <Link to="/" className="help-link">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6.667 6.667L2 10l4.667 3.333M9.333 6.667L14 10l-4.667 3.333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login