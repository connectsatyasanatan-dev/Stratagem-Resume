import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { authAPI } from '../../../api/auth.api'
import { useUIStore } from '../../../store/uiStore'
import Button from '../../../components/ui/Button/Button'
import './Register.css'

const registerSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/\d/, 'Must contain number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

const Register = () => {
  const navigate = useNavigate()
  const { showError, showSuccess } = useUIStore()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  const password = watch('password', '')

  useEffect(() => {
    // Add fade-in animation class
    const elements = document.querySelectorAll('.fade-in-up')
    elements.forEach((el, index) => {
      setTimeout(() => {
        el.classList.add('visible')
      }, index * 100)
    })
  }, [])

  const registerMutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: () => {
      showSuccess('Account created successfully! Please sign in.')
      navigate('/login')
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Registration failed. Please try again.'
      showError(message)
    },
  })

  const onSubmit = (data) => {
    if (!agreedToTerms) {
      showError('Please agree to the Terms of Service and Privacy Policy')
      return
    }
    const { confirmPassword, ...registerData } = data
    registerMutation.mutate(registerData)
  }

  // Password strength indicator
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { strength: 0, label: '', color: '' }
    let strength = 0
    if (pwd.length >= 8) strength++
    if (/[A-Z]/.test(pwd)) strength++
    if (/[a-z]/.test(pwd)) strength++
    if (/\d/.test(pwd)) strength++
    if (/[!@#$%^&*(),.?":{}|<>]/.test(pwd)) strength++

    if (strength <= 2) return { strength: 33, label: 'Weak', color: '#ff4d6d' }
    if (strength <= 3) return { strength: 66, label: 'Medium', color: '#fbbf24' }
    return { strength: 100, label: 'Strong', color: '#00d4aa' }
  }

  const passwordStrength = getPasswordStrength(password)

  return (
    <div className="register-page">
      {/* Background Elements */}
      <div className="register-bg-layer1"></div>
      <div className="register-bg-layer2"></div>
      <div className="register-bg-layer3"></div>

      {/* Left Side - Branding */}
      <div className="register-branding">
        <Link to="/" className="register-logo">
          <div className="register-logo-img">
            <img src="/src/assets/logo.png" alt="Stratagem AI" />
          </div>
          <span>STRATAGEM AI</span>
        </Link>

        <div className="register-branding-content fade-in-up">
          <h2 className="branding-headline">
            Elite Access to<br />
            <span className="gradient-text">Career Logistics</span>
          </h2>
          <p className="branding-description">
            Join thousands of successful job seekers who've transformed their resumes with AI-powered optimization.
          </p>

          <div className="branding-benefits">
            <div className="benefit-item">
              <div className="benefit-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="benefit-content">
                <h3>Instant ATS Optimization</h3>
                <p>Get your resume past applicant tracking systems automatically</p>
              </div>
            </div>

            <div className="benefit-item">
              <div className="benefit-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="benefit-content">
                <h3>AI-Powered Keywords</h3>
                <p>Match job descriptions with intelligent keyword integration</p>
              </div>
            </div>

            <div className="benefit-item">
              <div className="benefit-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="benefit-content">
                <h3>Real-Time Scoring</h3>
                <p>See your match percentage before you apply</p>
              </div>
            </div>
          </div>

          <div className="branding-trust">
            <div className="trust-badge">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 1.667L12.575 6.908l5.758.842-4.166 4.058.983 5.725L10 14.942l-5.15 2.708.983-5.725L1.667 7.75l5.758-.842L10 1.667z" fill="currentColor" />
              </svg>
              <span>Free to start</span>
            </div>
            <div className="trust-badge">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 1.667v16.666M10 1.667a8.333 8.333 0 100 16.666M10 1.667a8.333 8.333 0 110 16.666" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span>No credit card required</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="register-form-section">
        <div className="register-container">
          <div className="register-header fade-in-up">
            <div className="welcome-badge">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 14A6 6 0 108 2a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 6.5L7.5 9.5 5.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Get Started Free
            </div>
            <h1 className="register-title">Create your account</h1>
            <p className="register-subtitle">
              Start optimizing your resumes in under 2 minutes
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="register-form fade-in-up">
            <div className="form-group">
              <label htmlFor="full_name" className="form-label">
                Full name
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 10a3.333 3.333 0 100-6.667 3.333 3.333 0 000 6.667zM16.667 16.667v-1.667a3.333 3.333 0 00-3.334-3.333H6.667A3.333 3.333 0 003.333 15v1.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                  id="full_name"
                  type="text"
                  placeholder="John Doe"
                  className={`form-input ${errors.full_name ? 'error' : ''}`}
                  {...register('full_name')}
                  autoComplete="name"
                />
              </div>
              {errors.full_name && (
                <span className="error-message">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 13A6 6 0 107 1a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7 4v3M7 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {errors.full_name.message}
                </span>
              )}
            </div>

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
                  placeholder="Create a strong password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  {...register('password')}
                  autoComplete="new-password"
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
              {password && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div
                      className="strength-fill"
                      style={{
                        width: `${passwordStrength.strength}%`,
                        backgroundColor: passwordStrength.color
                      }}
                    ></div>
                  </div>
                  <span className="strength-label" style={{ color: passwordStrength.color }}>
                    {passwordStrength.label}
                  </span>
                </div>
              )}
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

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm password
              </label>
              <div className="input-wrapper">
                <svg className="input-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="3.333" y="8.333" width="13.333" height="8.333" rx="2" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M5.833 8.333V5.833a4.167 4.167 0 118.334 0v2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                  {...register('confirmPassword')}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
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
              {errors.confirmPassword && (
                <span className="error-message">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 13A6 6 0 107 1a6 6 0 000 12z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7 4v3M7 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            <div className="terms-checkbox">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="checkbox-input"
                />
                <span className="checkbox-custom"></span>
                <span className="checkbox-text">
                  I agree to the{' '}
                  <Link to="/terms" className="terms-link">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/privacy" className="terms-link">Privacy Policy</Link>
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={registerMutation.isPending}
              className="register-button"
              disabled={!agreedToTerms}
            >
              {registerMutation.isPending ? 'Creating account...' : 'Create account'}
            </Button>

            <div className="divider">
              <span>or sign up with</span>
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

          <div className="register-footer fade-in-up">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="login-link">
                Sign in →
              </Link>
            </p>
          </div>

          <div className="register-help fade-in-up">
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

export default Register