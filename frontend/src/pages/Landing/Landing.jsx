import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import './Landing.css'

export default function ATSLandingPage() {
  // ═══════════════════════════════════════════
  // STATE MANAGEMENT
  // ═══════════════════════════════════════════
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showAfter, setShowAfter] = useState(false)
  const [jobDescription, setJobDescription] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [activeTab, setActiveTab] = useState('keywords')
  const [openFaqIndex, setOpenFaqIndex] = useState(null)
  const [activeSection, setActiveSection] = useState('')
  
  const canvasRef = useRef(null)
  const heroStatsRef = useRef(null)
  const [statsVisible, setStatsVisible] = useState(false)

  // ═══════════════════════════════════════════
  // CUSTOM HOOKS
  // ═══════════════════════════════════════════
  
  // useNavScroll - tracks scroll for navbar blur
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      
      // Active section detection
      const sections = ['hero', 'problem', 'how-it-works', 'demo', 'features', 'comparison', 'testimonials', 'faq']
      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const rect = element.getBoundingClientRect()
          if (rect.top <= 100 && rect.bottom >= 100) {
            setActiveSection(section)
            break
          }
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // useScrollReveal - IntersectionObserver for fade-up animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    document.querySelectorAll('.fade-up').forEach((el) => {
      // Check if element is already in viewport on page load
      const rect = el.getBoundingClientRect()
      const isInViewport = rect.top < window.innerHeight && rect.bottom > 0
      if (isInViewport) {
        el.classList.add('visible')
      }
      observer.observe(el)
    })
    return () => observer.disconnect()
  }, [analysisResult])

  // Stats visibility observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStatsVisible(true)
        }
      },
      { threshold: 0.5 }
    )
    if (heroStatsRef.current) {
      observer.observe(heroStatsRef.current)
    }
    return () => observer.disconnect()
  }, [])

  // useCountUp hook implementation
  const useCountUp = (target, duration = 2000) => {
    const [count, setCount] = useState(0)
    
    useEffect(() => {
      if (!statsVisible) return
      
      let startTime = null
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime
        const progress = Math.min((currentTime - startTime) / duration, 1)
        const easeOut = 1 - Math.pow(1 - progress, 3)
        setCount(Math.floor(target * easeOut))
        
        if (progress < 1) {
          requestAnimationFrame(animate)
        }
      }
      requestAnimationFrame(animate)
    }, [target, duration, statsVisible])
    
    return count
  }

  const resumeCount = useCountUp(1247, 2000)
  const atsScore = useCountUp(87, 2000)

  // Canvas particle animation with proper cleanup and resize handling
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    
    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    setCanvasSize()
    
    const particles = []
    const particleCount = 160
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        color: Math.random() < 0.6 ? '#8892b0' : Math.random() < 0.85 ? '#4f8ef7' : '#00d4aa'
      })
    }
    
    let animationFrameId
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Update and draw particles
      particles.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        
        ctx.fillStyle = p.color
        ctx.fillRect(p.x, p.y, 2, 2)
        
        // Draw connecting lines
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          
          if (distance < 100) {
            ctx.strokeStyle = `rgba(136, 146, 176, ${0.15 * (1 - distance / 100)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()
          }
        }
      })
      
      animationFrameId = requestAnimationFrame(animate)
    }
    animate()
    
    // Handle window resize
    const handleResize = () => {
      setCanvasSize()
    }
    window.addEventListener('resize', handleResize, { passive: true })
    
    // Cleanup
    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // ═══════════════════════════════════════════
  // EVENT HANDLERS
  // ═══════════════════════════════════════════
  
  const scrollToSection = useCallback((id) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 80
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - offset
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' })
    }
    setMobileMenuOpen(false)
  }, [])

  const handleAnalyze = () => {
    setIsAnalyzing(true)
    setTimeout(() => {
      setAnalysisResult({
        keywords: {
          required: ['React', 'TypeScript', 'Redux', 'REST APIs', 'Git', 'Agile', 'Scrum'],
          preferred: ['GraphQL', 'AWS', 'Docker', 'Jest'],
          niceToHave: ['Leadership', 'Code Review']
        },
        issues: [
          { text: 'Missing keyword: TypeScript (appears 3x in JD)', severity: 'HIGH' },
          { text: 'Missing keyword: Redux (required skill)', severity: 'HIGH' },
          { text: 'Section header "Work History" not ATS-recognized', severity: 'MED' },
          { text: '2 experience bullets have no quantifiable metrics', severity: 'MED' },
          { text: 'Keyword density 0.6% — below 2% minimum', severity: 'HIGH' }
        ],
        score: {
          current: 34,
          breakdown: [
            { label: 'Keyword Match', value: 28 },
            { label: 'Format Compliance', value: 60 },
            { label: 'Section Structure', value: 45 },
            { label: 'Action Verb Score', value: 55 }
          ],
          estimated: '87–91%'
        }
      })
      setIsAnalyzing(false)
    }, 1800)
  }

  const fillSampleJD = () => {
    setJobDescription('We are hiring a Senior Frontend Engineer. Required: React, TypeScript, Redux, REST APIs, Git, Agile/Scrum, 3+ years experience, B.E/B.Tech. Preferred: GraphQL, AWS, Docker, Jest testing. Nice to have: Team leadership, code review experience.')
  }

  // ═══════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════
  
  return (
    <div className="ats-landing">

      {/* ═══════════════════════════════════════════
          SECTION 1: NAVBAR
          ═══════════════════════════════════════════ */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        <Link to="/" className="navbar-logo" aria-label="Stratagem AI Home">
          <div className="navbar-logo-img">
            <img src="/src/assets/logo.png" alt="Stratagem AI" />
          </div>
          <span>STRATAGEM AI</span>
        </Link>
        
        <div className={`navbar-nav ${mobileMenuOpen ? 'open' : ''}`}>
          <button 
            onClick={() => scrollToSection('features')}
            className={activeSection === 'features' ? 'active' : ''}
            aria-label="Navigate to Features section"
          >
            Features
          </button>
          <button 
            onClick={() => scrollToSection('how-it-works')}
            className={activeSection === 'how-it-works' ? 'active' : ''}
            aria-label="Navigate to How It Works section"
          >
            How It Works
          </button>
          <button 
            onClick={() => scrollToSection('demo')}
            className={activeSection === 'demo' ? 'active' : ''}
            aria-label="Navigate to ATS Score Demo section"
          >
            ATS Score
          </button>
          <button 
            onClick={() => scrollToSection('faq')}
            className={activeSection === 'faq' ? 'active' : ''}
            aria-label="Navigate to FAQ section"
          >
            FAQ
          </button>
        </div>

        <Link to="/register" className="navbar-cta" aria-label="Get started with resume optimization">
          Optimize My Resume →
        </Link>

        <button 
          className="hamburger"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </nav>

      {/* ═══════════════════════════════════════════
          SECTION 2: HERO
          ═══════════════════════════════════════════ */}
      <section className="hero" id="hero">
        <div className="hero-bg-layer1"></div>
        <div className="hero-bg-layer2"></div>
        <div className="hero-bg-layer3"></div>
        <canvas ref={canvasRef} className="hero-canvas"></canvas>
        
        <div className="hero-content">
          <div className="eyebrow-badge">
            ⚡ {resumeCount.toLocaleString()} resumes optimized this month
          </div>
          
          <h1 className="hero-headline">
            Advanced Career<br />
            <span className="gradient-text">Logistics Engine</span>
          </h1>
          
          <p className="hero-subheadline">
            Winning the job search requires more than a resume—it requires a stratagem. Our AI analyzes the battlefield (the JD), identifies missing intelligence, and crafts an elite, ATS-compliant profile in under 2 minutes.
          </p>
          
          <div className="hero-stats" ref={heroStatsRef}>
            <div className="stat-item">
              <div className="stat-number">{resumeCount.toLocaleString()}</div>
              <div className="stat-label">Resumes This Month</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{atsScore}%</div>
              <div className="stat-label">Avg ATS Match Score</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">&lt;2 min</div>
              <div className="stat-label">Processing Time</div>
            </div>
          </div>
          
          <div className="hero-cta-buttons">
            <Link to="/register" className="btn-primary">
              Optimize My Resume →
            </Link>
            <button 
              className="btn-secondary"
              onClick={() => scrollToSection('how-it-works')}
            >
              See How It Works ↓
            </button>
          </div>
        </div>

        <div className="hero-visual">
          <div className="resume-card-container">
            <div className="resume-card">
              <div className="card-toggle">
                <button 
                  className={`toggle-btn ${!showAfter ? 'active' : ''}`}
                  onClick={() => setShowAfter(false)}
                >
                  Before
                </button>
                <button 
                  className={`toggle-btn ${showAfter ? 'active' : ''}`}
                  onClick={() => setShowAfter(true)}
                >
                  After
                </button>
              </div>

              {!showAfter ? (
                // BEFORE STATE
                <>
                  <div className="card-header">
                    <div className="status-dot red"></div>
                    <span className="ats-score red">ATS Score: 34%</span>
                  </div>
                  
                  <div className="progress-bar-container">
                    <div className="progress-bar red" style={{ width: '34%' }}></div>
                  </div>
                  
                  <div className="issues-list">
                    <div className="issue-item">
                      <span>✗</span>
                      <span>Missing 14 required keywords</span>
                    </div>
                    <div className="issue-item">
                      <span>✗</span>
                      <span>ATS can't parse table layout</span>
                    </div>
                    <div className="issue-item">
                      <span>✗</span>
                      <span>Wrong section headers used</span>
                    </div>
                    <div className="issue-item">
                      <span>✗</span>
                      <span>Weak action verbs detected</span>
                    </div>
                    <div className="issue-item">
                      <span>✗</span>
                      <span>Keyword density: 0.4% (too low)</span>
                    </div>
                  </div>
                  
                  <div className="fate-badge rejected">
                    REJECTED BY ATS SYSTEM
                  </div>
                </>
              ) : (
                // AFTER STATE
                <>
                  <div className="card-header">
                    <div className="status-dot green"></div>
                    <span className="ats-score green">ATS Score: 91%</span>
                  </div>
                  
                  <div className="progress-bar-container">
                    <div className="progress-bar green" style={{ width: '91%' }}></div>
                  </div>
                  
                  <div className="fixes-list">
                    <div className="fix-item">
                      <span>✓</span>
                      <span>All 14 keywords integrated naturally</span>
                    </div>
                    <div className="fix-item">
                      <span>✓</span>
                      <span>Single-column ATS-compliant format</span>
                    </div>
                    <div className="fix-item">
                      <span>✓</span>
                      <span>Standard section headers applied</span>
                    </div>
                    <div className="fix-item">
                      <span>✓</span>
                      <span>Action verbs: Led, Architected, Built</span>
                    </div>
                    <div className="fix-item">
                      <span>✓</span>
                      <span>Keyword density: 2.8% (optimal)</span>
                    </div>
                  </div>
                  
                  <div className="fate-badge passed">
                    PASSES ALL 6 ATS PLATFORMS
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 3: PROBLEM BANNER
          ═══════════════════════════════════════════ */}
      <section className="problem-banner" id="problem">
        <div className="problem-grid">
          <div className="problem-card fade-up">
            <div className="problem-number">75%</div>
            <div className="problem-statement">Never Reach Human Eyes</div>
            <div className="problem-detail">
              Rejected automatically by ATS before any recruiter reviews them
            </div>
          </div>
          
          <div className="problem-card fade-up">
            <div className="problem-number">30–60 min</div>
            <div className="problem-statement">Wasted Per Application</div>
            <div className="problem-detail">
              Manual customization time per resume, multiplied by every job posting
            </div>
          </div>
          
          <div className="problem-card fade-up">
            <div className="problem-number">Version Hell</div>
            <div className="problem-statement">Resume_Final_v3_FINAL_2.docx</div>
            <div className="problem-detail">
              No system to track what was sent where, leading to duplicate errors
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 4: HOW IT WORKS
          ═══════════════════════════════════════════ */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-heading fade-up">
          <h2 className="section-title">
            From Generic Resume to Interview-Ready<br />
            <span className="gradient-text">in 3 Precise Steps</span>
          </h2>
          <p className="section-subtitle">
            No resume writing experience needed. The AI handles keyword analysis, section reordering, and ATS compliance automatically.
          </p>
        </div>

        <div className="steps-grid">
          <div className="step-card fade-up">
            <div className="step-number-bg">1</div>
            <svg className="step-icon" width="64" height="64" viewBox="0 0 64 64" fill="none">
              <path d="M32 8V56M8 32H56" stroke="var(--accent-blue)" strokeWidth="4" strokeLinecap="round"/>
              <path d="M32 16L40 8L32 0" stroke="var(--accent-blue)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h3 className="step-title">Upload Your Base Resume</h3>
            <p className="step-detail">
              Upload PDF or DOCX (max 5MB). Our parser extracts: name, contact info, all work history with dates and bullets, education, skills, certifications, and projects. Supports career switchers with multiple profile versions.
            </p>
          </div>

          <div className="step-card fade-up">
            <div className="step-number-bg">2</div>
            <svg className="step-icon" width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect x="12" y="12" width="40" height="40" rx="4" stroke="var(--accent-teal)" strokeWidth="4"/>
              <path d="M20 24H44M20 32H44M20 40H36" stroke="var(--accent-teal)" strokeWidth="4" strokeLinecap="round"/>
            </svg>
            <h3 className="step-title">Paste the Job Description</h3>
            <p className="step-detail">
              Paste the JD or drop in the URL. AI performs deep analysis: required vs. preferred skills, keyword frequency scoring, years of experience required, education requirements, and company culture signals. You see your match percentage before generation starts.
            </p>
          </div>

          <div className="step-card fade-up">
            <div className="step-number-bg">3</div>
            <svg className="step-icon" width="64" height="64" viewBox="0 0 64 64" fill="none">
              <path d="M32 8V40M32 40L24 32M32 40L40 32" stroke="var(--accent-blue)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 48H48" stroke="var(--accent-blue)" strokeWidth="4" strokeLinecap="round"/>
              <circle cx="32" cy="32" r="4" fill="var(--accent-teal)"/>
            </svg>
            <h3 className="step-title">Download Your Optimized Resume</h3>
            <p className="step-detail">
              AI rewrites bullet points with job-relevant keywords, reorders sections by relevance, replaces weak verbs (Led, Architected, Optimized), enforces ATS-safe formatting, and runs a final parse-test against 6 major ATS platforms. Download PDF, DOCX, or plain text in under 2 minutes.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 5: LIVE DEMO (Interactive)
          ═══════════════════════════════════════════ */}
      <section className="live-demo" id="demo">
        <div className="section-heading fade-up">
          <h2 className="section-title">Try It Live</h2>
          <p className="section-subtitle">
            Paste a job description and see what keywords you're missing
          </p>
        </div>

        <div className="demo-container">
          {/* LEFT PANEL - Input */}
          <div className="demo-panel fade-up">
            <label className="demo-label">Paste a Job Description</label>
            <textarea
              className="demo-textarea"
              placeholder="e.g. 'We are looking for a React developer with 3+ years experience in TypeScript, Node.js, REST APIs, and Agile methodology...'"
              rows={10}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <div className="demo-actions">
              <button className="btn-sample" onClick={fillSampleJD}>
                Try Sample JD →
              </button>
              <button 
                className="btn-analyze"
                onClick={handleAnalyze}
                disabled={!jobDescription || isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <div className="spinner"></div>
                    Scanning 47 requirements...
                  </>
                ) : (
                  <>Analyze Keywords →</>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT PANEL - Results */}
          <div className="demo-panel fade-up">
            {analysisResult ? (
              <>
                <div className="analysis-tabs">
                  <button 
                    className={`tab-btn ${activeTab === 'keywords' ? 'active' : ''}`}
                    onClick={() => setActiveTab('keywords')}
                  >
                    Keywords
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'issues' ? 'active' : ''}`}
                    onClick={() => setActiveTab('issues')}
                  >
                    Issues Found
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'score' ? 'active' : ''}`}
                    onClick={() => setActiveTab('score')}
                  >
                    ATS Score
                  </button>
                </div>

                <div className="tab-content">
                  {activeTab === 'keywords' && (
                    <div className="keywords-section">
                      <div>
                        <div className="keyword-group-label">Required</div>
                        <div className="keyword-pills">
                          {analysisResult.keywords.required.map((kw, i) => (
                            <span key={i} className="keyword-pill required">{kw}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="keyword-group-label">Preferred</div>
                        <div className="keyword-pills">
                          {analysisResult.keywords.preferred.map((kw, i) => (
                            <span key={i} className="keyword-pill preferred">{kw}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="keyword-group-label">Nice-to-Have</div>
                        <div className="keyword-pills">
                          {analysisResult.keywords.niceToHave.map((kw, i) => (
                            <span key={i} className="keyword-pill nice">{kw}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'issues' && (
                    <div className="issues-section">
                      {analysisResult.issues.map((issue, i) => (
                        <div key={i} className="issue-row">
                          <span className="issue-icon">✗</span>
                          <span className="issue-text">{issue.text}</span>
                          <span className={`severity-badge ${issue.severity.toLowerCase()}`}>
                            {issue.severity}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'score' && (
                    <div className="score-section">
                      <div className="score-big">
                        <span className="score-number">{analysisResult.score.current}%</span>
                        <span className="score-label">Current ATS Score</span>
                      </div>
                      
                      <div className="score-breakdown">
                        {analysisResult.score.breakdown.map((item, i) => (
                          <div key={i} className="breakdown-item">
                            <div className="breakdown-header">
                              <span>{item.label}</span>
                              <span>{item.value}%</span>
                            </div>
                            <div className="breakdown-bar-container">
                              <div 
                                className={`breakdown-bar ${item.value < 40 ? 'red' : item.value < 70 ? 'amber' : 'green'}`}
                                style={{ width: `${item.value}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      <div className="score-estimate">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <path d="M10 4V10L14 12" stroke="var(--accent-teal)" strokeWidth="2" strokeLinecap="round"/>
                          <circle cx="10" cy="10" r="8" stroke="var(--accent-teal)" strokeWidth="2"/>
                        </svg>
                        After optimization: estimated {analysisResult.score.estimated}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="demo-placeholder">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <circle cx="40" cy="40" r="30" stroke="var(--border-subtle)" strokeWidth="2"/>
                  <path d="M40 30V50M30 40H50" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <p>Paste a job description and click "Analyze Keywords" to see results</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 6: FEATURES
          ═══════════════════════════════════════════ */}
      <section className="features" id="features">
        <div className="section-heading fade-up">
          <h2 className="section-title">
            Built for Job Seekers Who Are<br />
            <span className="gradient-text">Tired of Being Ignored</span>
          </h2>
        </div>

        <div className="features-grid">
          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="20" stroke="var(--accent-blue)" strokeWidth="3"/>
              <circle cx="24" cy="24" r="12" stroke="var(--accent-blue)" strokeWidth="3"/>
              <circle cx="24" cy="24" r="4" fill="var(--accent-blue)"/>
            </svg>
            <h3 className="feature-title">Smart Keyword Extraction</h3>
            <p className="feature-detail">
              Reads the job description and identifies every required, preferred, and implicit keyword. Performs frequency analysis — 'React' appearing 4 times gets higher weight than 'Git' appearing once. Your resume gets the right words, weighted correctly.
            </p>
          </div>

          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M24 8L8 16V32L24 40L40 32V16L24 8Z" stroke="var(--accent-teal)" strokeWidth="3"/>
              <path d="M24 24L16 20M24 24L32 20M24 24V32" stroke="var(--accent-teal)" strokeWidth="3"/>
            </svg>
            <h3 className="feature-title">ATS-Safe Formatting</h3>
            <p className="feature-detail">
              Most resumes fail ATS because of tables, columns, headers/footers, and graphics that parsers can't read. Every output uses single-column layout, standard fonts (Arial/Calibri), ATS-recognized section headers, and clean date formatting. Tested against Workday, Greenhouse, Lever, Taleo, iCIMS, BambooHR.
            </p>
          </div>

          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M12 36L24 24L36 36M12 24L24 12L36 24" stroke="var(--accent-blue)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h3 className="feature-title">Bullet Point Rewriting</h3>
            <p className="feature-detail">
              Your experience is real. We only rewrite how it's expressed. Weak phrases like 'responsible for' become 'Led', 'Architected', 'Optimized'. Missing metrics get flagged. Keywords are woven in naturally — not stuffed. Keyword density stays in the 2–3% optimal range.
            </p>
          </div>

          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="8" y="12" width="32" height="8" rx="2" stroke="var(--accent-teal)" strokeWidth="3"/>
              <rect x="8" y="24" width="32" height="8" rx="2" stroke="var(--accent-teal)" strokeWidth="3"/>
              <rect x="8" y="36" width="32" height="8" rx="2" stroke="var(--accent-teal)" strokeWidth="3"/>
            </svg>
            <h3 className="feature-title">Section Reordering</h3>
            <p className="feature-detail">
              Tech role? Skills section moves up. Recent grad? Education comes before experience. Career switcher? Most transferable projects surface first. The AI follows a strict priority algorithm based on role type and years of experience.
            </p>
          </div>

          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="16" stroke="#fbbf24" strokeWidth="3"/>
              <path d="M24 16V24L30 28" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round"/>
            </svg>
            <h3 className="feature-title">Match Score Before You Generate</h3>
            <p className="feature-detail">
              Before the AI touches your resume, you see your current match percentage, every missing skill, keyword gaps, and whether you meet the experience requirement. You decide if the application is worth sending — not the ATS.
            </p>
          </div>

          <div className="feature-card fade-up">
            <svg className="feature-icon" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M24 8V24M24 24L32 16M24 24L16 16" stroke="var(--accent-blue)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 32H36" stroke="var(--accent-blue)" strokeWidth="3" strokeLinecap="round"/>
            </svg>
            <h3 className="feature-title">Export in 3 Formats</h3>
            <p className="feature-detail">
              Download as PDF/A (embedded fonts, no compression artifacts), DOCX for further editing, or plain text for copy-pasting into online forms. Auto-named: FirstName_LastName_CompanyName_Role.pdf
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 7: ATS COMPARISON
          ═══════════════════════════════════════════ */}
      <section className="ats-comparison" id="comparison">
        <div className="section-heading fade-up">
          <h2 className="section-title">
            Your Resume. <span className="gradient-text">Before and After.</span>
          </h2>
        </div>

        <div className="comparison-grid">
          {/* BEFORE CARD */}
          <div className="comparison-card before fade-up">
            <div className="comparison-header">
              <span className="comparison-label">WITHOUT OPTIMIZATION</span>
            </div>
            
            <div className="comparison-score">
              <span className="score-big red">38%</span>
              <span className="score-label">ATS Score</span>
            </div>
            
            <div className="progress-bar-container">
              <div className="progress-bar red" style={{ width: '38%' }}></div>
            </div>
            
            <div className="comparison-list">
              <div className="comparison-item red">
                <span>✗</span>
                <span>Missing 12 required keywords</span>
              </div>
              <div className="comparison-item red">
                <span>✗</span>
                <span>Wrong keyword density (0.4%)</span>
              </div>
              <div className="comparison-item red">
                <span>✗</span>
                <span>ATS can't parse multi-column layout</span>
              </div>
              <div className="comparison-item red">
                <span>✗</span>
                <span>Custom section headers not recognized</span>
              </div>
              <div className="comparison-item red">
                <span>✗</span>
                <span>Weak action verbs throughout</span>
              </div>
              <div className="comparison-item red">
                <span>✗</span>
                <span>No quantifiable achievements in 3 bullets</span>
              </div>
            </div>
            
            <div className="fate-badge rejected">
              AUTO-REJECTED
            </div>
          </div>

          {/* VS DIVIDER */}
          <div className="vs-divider">
            <div className="vs-line"></div>
            <div className="vs-pill">VS</div>
            <div className="vs-line"></div>
          </div>

          {/* AFTER CARD */}
          <div className="comparison-card after fade-up">
            <div className="comparison-header">
              <span className="comparison-label">AFTER OPTIMIZATION</span>
            </div>
            
            <div className="comparison-score">
              <span className="score-big green">87%</span>
              <span className="score-label">ATS Score</span>
            </div>
            
            <div className="progress-bar-container">
              <div className="progress-bar green" style={{ width: '87%' }}></div>
            </div>
            
            <div className="comparison-list">
              <div className="comparison-item green">
                <span>✓</span>
                <span>All 12 keywords integrated naturally</span>
              </div>
              <div className="comparison-item green">
                <span>✓</span>
                <span>Keyword density: 2.8% (optimal range)</span>
              </div>
              <div className="comparison-item green">
                <span>✓</span>
                <span>Single-column ATS-compliant layout</span>
              </div>
              <div className="comparison-item green">
                <span>✓</span>
                <span>Standard headers: Experience, Skills, Education</span>
              </div>
              <div className="comparison-item green">
                <span>✓</span>
                <span>Action verbs: Led, Architected, Optimized, Built</span>
              </div>
              <div className="comparison-item green">
                <span>✓</span>
                <span>Metrics added where applicable</span>
              </div>
            </div>
            
            <div className="fate-badge passed">
              PASSES ALL 6 ATS PLATFORMS
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 8: TESTIMONIALS
          ═══════════════════════════════════════════ */}
      <section className="testimonials" id="testimonials">
        <div className="section-heading fade-up">
          <h2 className="section-title">
            Real People. <span className="gradient-text">Real Callbacks.</span>
          </h2>
          <p className="section-subtitle">
            Not cherry-picked. These are the stories we hear every week.
          </p>
        </div>

        <div className="testimonials-grid">
          <div className="testimonial-card fade-up">
            <div className="testimonial-stars">
              {[...Array(5)].map((_, i) => (
                <span key={i}>★</span>
              ))}
            </div>
            <p className="testimonial-quote">
              "I was stuck at 42% match score for 3 weeks, getting zero responses. After optimization I hit 89%. Got a callback from Razorpay within 3 days. The keyword analysis showed me exactly what I was missing."
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">RS</div>
              <div className="author-info">
                <div className="author-name">Rahul Sharma</div>
                <div className="author-role">SWE at Razorpay</div>
              </div>
            </div>
            <div className="testimonial-tag">42% → 89% match score</div>
          </div>

          <div className="testimonial-card fade-up">
            <div className="testimonial-stars">
              {[...Array(5)].map((_, i) => (
                <span key={i}>★</span>
              ))}
            </div>
            <p className="testimonial-quote">
              "I had a 4-month employment gap and genuinely thought I was unhireable. The tool restructured my resume to highlight my freelance projects instead, fixed the section order, and I got 4 interviews in 2 weeks. I didn't know formatting mattered that much."
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">AK</div>
              <div className="author-info">
                <div className="author-name">Ananya Krishnan</div>
                <div className="author-role">Data Analyst at Swiggy</div>
              </div>
            </div>
            <div className="testimonial-tag">4 interviews in 2 weeks</div>
          </div>

          <div className="testimonial-card fade-up">
            <div className="testimonial-stars">
              {[...Array(5)].map((_, i) => (
                <span key={i}>★</span>
              ))}
            </div>
            <p className="testimonial-quote">
              "Was applying to 60+ jobs and spending 45 minutes per resume. Now it takes me 90 seconds. The match score feature alone is worth it — I stopped applying to jobs where I was below 70% match."
            </p>
            <div className="testimonial-author">
              <div className="author-avatar">KM</div>
              <div className="author-info">
                <div className="author-name">Karan Mehta</div>
                <div className="author-role">SDE-2 at Flipkart</div>
              </div>
            </div>
            <div className="testimonial-tag">45 min → 90 seconds per resume</div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 9: FAQ (Accordion)
          ═══════════════════════════════════════════ */}
      <section className="faq" id="faq">
        <div className="section-heading fade-up">
          <h2 className="section-title">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
        </div>

        <div className="faq-list">
          {[
            {
              q: "Does it work with all ATS platforms?",
              a: "Yes. Every generated resume is validated against Workday, Greenhouse, Lever, Taleo, iCIMS, and BambooHR — the six most widely used ATS platforms. We run an internal parse test before delivery and target 95%+ parsing accuracy."
            },
            {
              q: "Will the AI make up skills I don't have?",
              a: "No. This is a hard rule in our system. The AI only uses keywords and terminology that align with your actual experience. It may replace synonyms — for example, if your resume says 'JavaScript' but the JD says 'React.js', it updates the framing. It never fabricates experience."
            },
            {
              q: "What file formats can I upload and download?",
              a: "Upload: PDF or DOCX up to 5MB. Download: PDF/A (embedded fonts), DOCX, or plain text. Files are auto-named as FirstName_LastName_Company_Role.pdf."
            },
            {
              q: "How does it handle employment gaps?",
              a: "Gaps over 1 year are handled with a functional format that de-emphasizes date ranges and highlights skills and achievements instead. You'll also see a suggestion to add a brief explanation if relevant (sabbatical, education, caregiving)."
            },
            {
              q: "What if my resume has very little experience?",
              a: "For under 1 year of experience, the AI automatically emphasizes education, projects, internships, and coursework. For fresh graduates, it can also reorder the resume to lead with projects and skills before work history."
            },
            {
              q: "How is this different from a resume checker?",
              a: "Resume checkers identify problems. We fix them. You don't get a list of issues to manually resolve — you get a fully rewritten, optimized, ATS-compliant resume file ready to submit."
            }
          ].map((faq, index) => (
            <div key={index} className="faq-item fade-up">
              <button 
                className={`faq-question ${openFaqIndex === index ? 'open' : ''}`}
                onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
              >
                <span>{faq.q}</span>
                <span className="faq-arrow">{openFaqIndex === index ? '−' : '+'}</span>
              </button>
              <div className={`faq-answer ${openFaqIndex === index ? 'open' : ''}`}>
                <p>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 10: FINAL CTA
          ═══════════════════════════════════════════ */}
      <section className="final-cta">
        <div className="final-cta-content fade-up">
          <div className="cta-eyebrow">Your resume is probably getting auto-rejected right now.</div>
          <h2 className="cta-headline">
            Don't Let Robots<br />
            <span className="gradient-text">Decide Your Career</span>
          </h2>
          <p className="cta-subtext">
            Paste your resume and a job description. See your ATS score in 45 seconds. Get the optimized version in under 2 minutes.
          </p>
          <div className="cta-badges">
            <span>✓ Free to use</span>
            <span>✓ No credit card</span>
            <span>✓ Results in under 1 minute</span>
          </div>
          <Link to="/register" className="btn-primary btn-large">
            Optimize My Resume — It's Free →
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 11: FOOTER
          ═══════════════════════════════════════════ */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-col">
            <div className="footer-logo">
              <div className="footer-logo-img">
                <img src="/src/assets/logo.png" alt="Stratagem AI" />
              </div>
              <span>STRATAGEM AI</span>
            </div>
            <p className="footer-tagline">
              Advanced career logistics and resume intelligence suite. High-tier placement stratagems.
            </p>
            <div className="footer-social">
              <a href="#github" aria-label="GitHub">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 0C4.477 0 0 4.477 0 10c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C17.137 18.165 20 14.418 20 10c0-5.523-4.477-10-10-10z"/>
                </svg>
              </a>
              <a href="#linkedin" aria-label="LinkedIn">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M18.5 0h-17A1.5 1.5 0 000 1.5v17A1.5 1.5 0 001.5 20h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0018.5 0zM6 17H3V8h3v9zM4.5 6.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zM17 17h-3v-4.5c0-1.12-.02-2.56-1.56-2.56-1.56 0-1.8 1.22-1.8 2.48V17h-3V8h2.88v1.23h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.59V17z"/>
                </svg>
              </a>
              <a href="#twitter" aria-label="Twitter">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M6.29 18.25c7.55 0 11.67-6.25 11.67-11.67 0-.18 0-.35-.01-.53A8.35 8.35 0 0020 3.92a8.18 8.18 0 01-2.36.65 4.12 4.12 0 001.8-2.27 8.22 8.22 0 01-2.6 1 4.1 4.1 0 00-6.99 3.74 11.65 11.65 0 01-8.46-4.29 4.1 4.1 0 001.27 5.47 4.07 4.07 0 01-1.86-.51v.05a4.1 4.1 0 003.29 4.02 4.1 4.1 0 01-1.85.07 4.1 4.1 0 003.83 2.85A8.23 8.23 0 010 16.4a11.62 11.62 0 006.29 1.84"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <button onClick={() => scrollToSection('features')}>Features</button>
            <button onClick={() => scrollToSection('how-it-works')}>How It Works</button>
            <button onClick={() => scrollToSection('demo')}>ATS Score</button>
            <Link to="/register">Pricing</Link>
          </div>

          <div className="footer-col">
            <h4>Resources</h4>
            <a href="#guide">Resume Guide</a>
            <a href="#ats">ATS Explained</a>
            <a href="#keywords">Keyword Tips</a>
            <a href="#blog">Blog</a>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <a href="#about">About</a>
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
            <a href="#contact">Contact</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 Stratagem AI. All rights reserved.</p>
          <p className="footer-credit">Built with Anthropic Claude API</p>
        </div>
      </footer>
    </div>
  )
}
