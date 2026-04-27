import React, { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Trash2, Upload, Save, ChevronDown, ChevronUp,
  Info, CheckCircle, FileText, AlertCircle, User,
  Briefcase, GraduationCap, Code, FolderOpen, Award, Globe,
  Rocket, Sparkles, Layout, Zap, ArrowRight, Shield, Loader2
} from 'lucide-react'
import { resumesAPI } from '../../api/resumes.api'
import { useUIStore } from '../../store/uiStore'
import Button from '../../components/ui/Button/Button'
import './BaseResume.css'

// ─── Zod Schema ───────────────────────────────────────────────────────────────
const schema = z.object({
  title: z.string().min(1, 'Resume title is required'),
  contact_info: z.object({
    first_name: z.string().min(1, 'First name is required'),
    last_name:  z.string().min(1, 'Last name is required'),
    email:      z.string().email('Enter a valid email address'),
    phone:      z.string().optional(),
    location:   z.string().optional(),
    linkedin_url:  z.string().optional(),
    github_url:    z.string().optional(),
    portfolio_url: z.string().optional(),
  }),
  professional_summary: z.string().optional(),
  work_experiences: z.array(z.object({
    company:    z.string().min(1, 'Company is required'),
    title:      z.string().min(1, 'Job title is required'),
    location:   z.string().optional(),
    start_date: z.string().min(1, 'Start date is required'),
    end_date:   z.string().optional(),
    is_current: z.boolean().default(false),
    bullets:    z.array(z.string()).default([]),
  })).default([]),
  education: z.array(z.object({
    institution:    z.string().min(1, 'Institution is required'),
    degree:         z.string().min(1, 'Degree is required'),
    field_of_study: z.string().optional(),
    start_date:     z.string().optional(),
    end_date:       z.string().optional(),
  })).default([]),
  skills: z.array(z.object({
    category: z.string().min(1, 'Category required'),
    skills:   z.string().min(1, 'Add skills'),
  })).default([]),
})

/* ── UI Components ── */
const Section = ({ icon: Icon, title, badge, children, defaultOpen = true, accent = 'blue' }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <motion.div 
      className={`resume-section-card ${open ? 'is-open' : ''}`}
      layout
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <button className="section-head-btn" onClick={() => setOpen(!open)} type="button">
        <div className="head-content">
          <div className={`head-icon-box icon-${accent}`}>
            <Icon size={18} />
          </div>
          <div className="head-text">
            <span className="title">{title}</span>
            {badge > 0 && <span className="item-count">{badge} item{badge !==1 ? 's' : ''}</span>}
          </div>
        </div>
        <div className="head-chevron">
          <ChevronDown size={18} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: '0.3s' }} />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div 
            className="section-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="content-inner">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const Field = ({ label, required, hint, error, children }) => (
  <div className={`field-box ${error ? 'has-error' : ''}`}>
    <div className="field-label-wrap">
      <label className="field-label">
        {label} {required && <span className="req">*</span>}
      </label>
      {hint && (
        <div className="field-hint-trigger">
          <Info size={13} />
          <div className="field-hint-pop">{hint}</div>
        </div>
      )}
    </div>
    <div className="field-control">{children}</div>
    <AnimatePresence>
      {error && (
        <motion.p 
          className="field-error-msg"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AlertCircle size={12} /> {error}
        </motion.p>
      )}
    </AnimatePresence>
  </div>
)

const TextInput = React.forwardRef(({ error, ...props }, ref) => (
  <input ref={ref} className={`premium-input ${error ? 'error' : ''}`} {...props} />
))
TextInput.displayName = 'TextInput'

/* ── Main Component ── */
const BaseResume = () => {
  const { showSuccess, showError } = useUIStore()
  const queryClient = useQueryClient()
  const [uploadLoading, setUploadLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const { data: resumeData, isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => resumesAPI.list(),
  })
  const existing = resumeData?.resumes?.[0]

  const toSkillStr = (skills) => Array.isArray(skills) ? skills.join(', ') : (skills || '')

  const {
    register, handleSubmit, control, reset, watch,
    formState: { errors, isDirty },
  } = useForm({ 
    resolver: zodResolver(schema),
    defaultValues: {
      title: 'My Professional Resume',
      contact_info: { first_name:'', last_name:'', email:'', phone:'', location:'' },
      work_experiences: [],
      education: [],
      skills: []
    }
  })

  useEffect(() => {
    if (existing) {
      reset({
        title: existing.title,
        contact_info: existing.contact_info,
        professional_summary: existing.professional_summary || '',
        work_experiences: existing.work_experiences || [],
        education: existing.education || [],
        skills: (existing.skills || []).map(s => ({
          category: s.category,
          skills: toSkillStr(s.skills),
        })),
      })
    }
  }, [existing, reset])

  const { fields: expFields,   append: addExp,   remove: removeExp   } = useFieldArray({ control, name: 'work_experiences' })
  const { fields: eduFields,   append: addEdu,   remove: removeEdu   } = useFieldArray({ control, name: 'education' })
  const { fields: skillFields, append: addSkill, remove: removeSkill } = useFieldArray({ control, name: 'skills' })

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        ...data,
        skills: data.skills.map(s => ({
          category: s.category,
          skills: s.skills.split(',').map(sk => sk.trim()).filter(Boolean),
        })),
      }
      return existing ? resumesAPI.update(existing.id, payload) : resumesAPI.create(payload)
    },
    onSuccess: () => {
      showSuccess('Master resume locked in.')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      queryClient.invalidateQueries(['resumes'])
    },
    onError: (err) => showError(err.response?.data?.detail || 'Handshake failed with server'),
  })

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadLoading(true)
    try {
      const parsed = await resumesAPI.upload(file)
      reset({
        ...parsed,
        skills: (parsed.skills || []).map(s => ({ category: s.category, skills: toSkillStr(s.skills) }))
      })
      showSuccess('Resume intelligence extracted!')
    } catch { showError('AI parsing limit reached or invalid file.') }
    finally { setUploadLoading(false) }
  }

  if (isLoading) return <div className="page-loader"><Loader2 className="spin" /></div>

  return (
    <motion.div 
      className="base-resume-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="page-header-premium">
        <div className="header-left">
          <div className="eyebrow"><Shield size={12} /> Data Privacy Active</div>
          <h1 className="page-title">Master Resume</h1>
          <p className="page-subtitle">Your source of truth. AI uses this data to build every tailored application.</p>
        </div>
        <div className="header-actions">
           <input
            id="file-up"
            type="file"
            accept=".pdf,.docx"
            onChange={handleUpload}
            hidden
          />
          <Button variant="secondary" loading={uploadLoading} onClick={() => document.getElementById('file-up').click()}>
            <Upload size={16} /> Import Legacy CV
          </Button>
          <Button variant="primary" onClick={handleSubmit(d => saveMutation.mutate(d))} loading={saveMutation.isPending}>
            <Save size={16} /> Lock Changes
          </Button>
        </div>
      </div>

      <div className="resume-grid">
        <div className="resume-main-col">
          <form className="resume-form-stack">
            
            {/* 1. Global Meta */}
            <motion.div className="resume-card-simple" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <Field label="Portfolio Title" required hint="e.g. Senior Software Engineer - 2024" error={errors.title?.message}>
                <TextInput placeholder="My Master Profile" {...register('title')} />
              </Field>
            </motion.div>

            {/* 2. Identity */}
            <Section icon={User} title="Core Identity" accent="blue">
              <div className="form-grid-2">
                <Field label="First Name" required error={errors.contact_info?.first_name?.message}>
                  <TextInput placeholder="Jane" {...register('contact_info.first_name')} />
                </Field>
                <Field label="Last Name" required error={errors.contact_info?.last_name?.message}>
                  <TextInput placeholder="Smith" {...register('contact_info.last_name')} />
                </Field>
                <Field label="Primary Email" required error={errors.contact_info?.email?.message}>
                  <TextInput type="email" placeholder="jane@example.com" {...register('contact_info.email')} />
                </Field>
                <Field label="Phone Number" hint="Professional phone only">
                  <TextInput placeholder="+1 234..." {...register('contact_info.phone')} />
                </Field>
                <Field label="Professional Links" hint="LinkedIn, GitHub, Portfolio">
                  <div className="links-group">
                    <TextInput placeholder="LinkedIn URL" {...register('contact_info.linkedin_url')} />
                    <TextInput placeholder="GitHub URL" {...register('contact_info.github_url')} />
                  </div>
                </Field>
              </div>
            </Section>

            {/* 3. Narrative */}
            <Section icon={FileText} title="Professional Narrative" accent="teal">
              <Field label="Summary" hint="AI will re-frame this based on each Job Description">
                <div className="textarea-container">
                  <textarea 
                    className="textarea-premium" 
                    rows={5} 
                    placeholder="Briefly describe your career value proposition..."
                    {...register('professional_summary')}
                  />
                  <div className="textarea-glow" />
                </div>
              </Field>
            </Section>

            {/* 4. Experience */}
            <Section icon={Briefcase} title="Career History" badge={expFields.length} accent="purple">
              <div className="stagger-list">
                {expFields.map((field, index) => (
                  <motion.div key={field.id} className="nested-item-card" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="item-head">
                      <span className="item-index">#{index + 1} Position</span>
                      <button type="button" className="icon-btn-danger" onClick={() => removeExp(index)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="form-grid-2">
                      <Field label="Job Title" required error={errors.work_experiences?.[index]?.title?.message}>
                        <TextInput placeholder="Lead Architect" {...register(`work_experiences.${index}.title`)} />
                      </Field>
                      <Field label="Employer" required error={errors.work_experiences?.[index]?.company?.message}>
                        <TextInput placeholder="Tech Corp" {...register(`work_experiences.${index}.company`)} />
                      </Field>
                    </div>
                    <div className="form-grid-2">
                       <Field label="Start Month/Year" required error={errors.work_experiences?.[index]?.start_date?.message}>
                        <TextInput placeholder="2021-01" {...register(`work_experiences.${index}.start_date`)} />
                      </Field>
                      <Field label="End Month/Year" hint="Empty for Present">
                        <TextInput placeholder="YYYY-MM" {...register(`work_experiences.${index}.end_date`)} />
                      </Field>
                    </div>
                    <Field label="Impact Bullets" hint="Start with hard verbs. AI will optimize these.">
                      <textarea 
                        className="textarea-premium-sm" 
                        rows={4}
                        placeholder="• Delivered X which resulted in Y..."
                        defaultValue={(field.bullets || []).join('\n')}
                        onChange={(e) => {
                          const val = e.target.value.split('\n').filter(Boolean)
                          register(`work_experiences.${index}.bullets`).onChange({ target: { value: val } })
                        }}
                      />
                    </Field>
                  </motion.div>
                ))}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => addExp({ company:'', title:'', start_date:'' })} className="add-btn-full">
                <Plus size={14} /> Add Work Experience
              </Button>
            </Section>

             {/* 5. Skills */}
             <Section icon={Zap} title="Capabilities" badge={skillFields.length} accent="amber">
              <div className="skills-grid-editor">
                {skillFields.map((field, index) => (
                  <motion.div key={field.id} className="skill-row-premium">
                    <TextInput placeholder="Category (e.g. Tools)" {...register(`skills.${index}.category`)} className="cat-input" />
                    <TextInput placeholder="Python, Git, React..." {...register(`skills.${index}.skills`)} className="skills-input" />
                    <button type="button" className="icon-btn-danger-sm" onClick={() => removeSkill(index)}><Trash2 size={14} /></button>
                  </motion.div>
                ))}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => addSkill({ category:'', skills:'' })} className="add-btn-full">
                <Plus size={14} /> New Capability Group
              </Button>
            </Section>

          </form>
        </div>

        {/* Sticky Sidebar Helper */}
        <div className="resume-sidebar-col">
          <div className="sticky-helper">
             <div className="helper-card">
               <div className="helper-head">
                 <Sparkles size={16} />
                 <span>Optimization Tip</span>
               </div>
               <p>Your master resume should be exhaustive. When we optimize, AI will pick the most relevant bits for each job, so include everything here!</p>
             </div>
             
             <div className="status-monitor">
               <div className="monitor-line">
                 <span>Completion</span>
                 <span>78%</span>
               </div>
               <div className="progress-bar-thin"><div className="fill" style={{ width: '78%' }} /></div>
             </div>

             <div className="quick-save">
                <p>Unsaved changes detected</p>
                <Button variant="primary" size="lg" className="w-full" onClick={handleSubmit(d => saveMutation.mutate(d))} loading={saveMutation.isPending}>
                  Double Check & Save
                </Button>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default BaseResume