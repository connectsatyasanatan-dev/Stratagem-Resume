import React, { useRef } from 'react'
import { X, Download, FileText, Printer } from 'lucide-react'
import './ResumePreviewModal.css'

// ── Build HTML resume for preview & PDF print ────────────────────────────
const buildResumeHTML = (data) => {
  const r = data || {}
  const c = r.contact_info || {}
  const name = `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Your Name'

  const contactParts = [c.email, c.phone, c.location].filter(Boolean).join('  •  ')
  const links = [
    c.linkedin_url ? `<a href="${c.linkedin_url}" target="_blank">${c.linkedin_url.replace('https://', '')}</a>` : '',
    c.github_url   ? `<a href="${c.github_url}" target="_blank">${c.github_url.replace('https://', '')}</a>` : '',
    c.portfolio_url ? `<a href="${c.portfolio_url}" target="_blank">${c.portfolio_url.replace('https://', '')}</a>` : '',
  ].filter(Boolean).join('  •  ')

  const expHTML = (r.work_experiences || []).map(exp => `
    <div class="entry">
      <div class="entry-top">
        <div>
          <span class="entry-title">${exp.title || ''}</span>
          <span class="entry-company"> — ${exp.company || ''}</span>
          ${exp.location ? `<span class="entry-location"> · ${exp.location}</span>` : ''}
        </div>
        <span class="entry-dates">${[exp.start_date, exp.is_current ? 'Present' : exp.end_date].filter(Boolean).join(' – ')}</span>
      </div>
      ${(exp.bullets || []).length ? `<ul>${(exp.bullets || []).map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
    </div>`).join('')

  const eduHTML = (r.education || []).map(edu => `
    <div class="entry">
      <div class="entry-top">
        <div>
          <span class="entry-title">${edu.degree || ''}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</span>
          <span class="entry-company"> — ${edu.institution || ''}</span>
        </div>
        <span class="entry-dates">${[edu.start_date, edu.end_date].filter(Boolean).join(' – ')}</span>
      </div>
      ${edu.gpa ? `<div class="entry-gpa">GPA: ${edu.gpa}</div>` : ''}
    </div>`).join('')

  const skillsHTML = (r.skills || []).map(s => {
    const list = Array.isArray(s.skills) ? s.skills.join(', ') : (s.skills || '')
    return `<div class="skill-row"><span class="skill-cat">${s.category}:</span> ${list}</div>`
  }).join('')

  const projectsHTML = (r.projects || []).map(p => `
    <div class="entry">
      <div class="entry-top">
        <span class="entry-title">${p.name || ''}</span>
        ${p.url ? `<a href="${p.url}" class="entry-link" target="_blank">${p.url}</a>` : ''}
      </div>
      ${p.description ? `<p class="entry-desc">${p.description}</p>` : ''}
      ${(p.bullets || []).length ? `<ul>${p.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      ${(p.tech_stack || []).length ? `<div class="tech-stack">${p.tech_stack.join(' · ')}</div>` : ''}
    </div>`).join('')

  const certsHTML = (r.certifications || []).map(cert => `
    <div class="entry">
      <div class="entry-top">
        <span class="entry-title">${cert.name || ''}</span>
        <span class="entry-dates">${cert.issue_date || ''}</span>
      </div>
      <div class="entry-company">${cert.issuer || ''}</div>
    </div>`).join('')

  return `
    <div class="resume-doc">
      <div class="resume-header">
        <h1 class="resume-name">${name}</h1>
        ${contactParts ? `<p class="resume-contact">${contactParts}</p>` : ''}
        ${links ? `<p class="resume-links">${links}</p>` : ''}
      </div>

      ${r.professional_summary ? `
        <section>
          <h2 class="section-heading">Professional Summary</h2>
          <p class="summary-text">${r.professional_summary}</p>
        </section>` : ''}

      ${expHTML ? `
        <section>
          <h2 class="section-heading">Work Experience</h2>
          ${expHTML}
        </section>` : ''}

      ${eduHTML ? `
        <section>
          <h2 class="section-heading">Education</h2>
          ${eduHTML}
        </section>` : ''}

      ${skillsHTML ? `
        <section>
          <h2 class="section-heading">Skills</h2>
          <div class="skills-grid">${skillsHTML}</div>
        </section>` : ''}

      ${projectsHTML ? `
        <section>
          <h2 class="section-heading">Projects</h2>
          ${projectsHTML}
        </section>` : ''}

      ${certsHTML ? `
        <section>
          <h2 class="section-heading">Certifications</h2>
          ${certsHTML}
        </section>` : ''}
    </div>`
}

// ── Build plain text for DOCX-like download ──────────────────────────────
const buildPlainText = (data) => {
  const r = data || {}
  const c = r.contact_info || {}
  const name = `${c.first_name || ''} ${c.last_name || ''}`.trim()
  const lines = []

  if (name) { lines.push(name); lines.push('='.repeat(60)) }
  const contact = [c.email, c.phone, c.location].filter(Boolean).join(' | ')
  if (contact) lines.push(contact)
  if (c.linkedin_url) lines.push(c.linkedin_url)
  if (c.github_url)   lines.push(c.github_url)
  lines.push('')

  if (r.professional_summary) {
    lines.push('PROFESSIONAL SUMMARY')
    lines.push('-'.repeat(40))
    lines.push(r.professional_summary)
    lines.push('')
  }

  if (r.work_experiences?.length) {
    lines.push('WORK EXPERIENCE')
    lines.push('-'.repeat(40))
    r.work_experiences.forEach(exp => {
      lines.push(`${exp.title || ''} | ${exp.company || ''}`)
      const dates = [exp.start_date, exp.is_current ? 'Present' : exp.end_date].filter(Boolean).join(' - ')
      if (dates) lines.push(dates)
      if (exp.location) lines.push(exp.location);
      (exp.bullets || []).forEach(b => lines.push(`  • ${b}`))
      lines.push('')
    })
  }

  if (r.education?.length) {
    lines.push('EDUCATION')
    lines.push('-'.repeat(40))
    r.education.forEach(edu => {
      lines.push(`${edu.degree || ''}${edu.field_of_study ? ' in ' + edu.field_of_study : ''} | ${edu.institution || ''}`)
      const dates = [edu.start_date, edu.end_date].filter(Boolean).join(' - ')
      if (dates) lines.push(dates)
      lines.push('')
    })
  }

  if (r.skills?.length) {
    lines.push('SKILLS')
    lines.push('-'.repeat(40))
    r.skills.forEach(s => {
      const list = Array.isArray(s.skills) ? s.skills.join(', ') : s.skills
      lines.push(`${s.category}: ${list}`)
    })
    lines.push('')
  }

  if (r.projects?.length) {
    lines.push('PROJECTS')
    lines.push('-'.repeat(40))
    r.projects.forEach(p => {
      lines.push(p.name || '')
      if (p.description) lines.push(p.description)
      if (p.tech_stack?.length) lines.push(`Tech: ${p.tech_stack.join(', ')}`)
      lines.push('')
    })
  }

  return lines.join('\n')
}

// ── Modal Component ───────────────────────────────────────────────────────
const ResumePreviewModal = ({ isOpen, onClose, resumeData, jobTitle, companyName }) => {
  const iframeRef = useRef(null)

  if (!isOpen || !resumeData) return null

  const c = resumeData?.contact_info || {}
  const personName = `${c.first_name || 'Resume'}_${c.last_name || ''}`.trim()
  const fileName = `${personName}_${companyName || jobTitle || 'Optimized'}`.replace(/\s+/g, '_')

  // ── PDF via print ──
  const handleDownloadPDF = () => {
    const printStyles = `
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family: Arial, sans-serif; font-size: 10.5pt; color: #111; padding: 28px 36px; }
        .resume-doc { max-width: 100%; }
        .resume-name { font-size: 18pt; font-weight: 700; margin-bottom: 4px; }
        .resume-contact { font-size: 9.5pt; color: #444; margin-bottom: 2px; }
        .resume-links { font-size: 9.5pt; color: #1a56db; margin-bottom: 14px; }
        .resume-links a { color: #1a56db; text-decoration: none; }
        .section-heading { font-size: 10.5pt; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.8px; border-bottom: 1.5px solid #111; padding-bottom: 2px;
          margin: 14px 0 8px; }
        .entry { margin-bottom: 10px; }
        .entry-top { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; }
        .entry-title { font-weight: 700; font-size: 10.5pt; }
        .entry-company { font-size: 10pt; }
        .entry-location { font-size: 9.5pt; color: #666; }
        .entry-dates { font-size: 9.5pt; color: #555; white-space: nowrap; }
        .entry-desc { font-size: 10pt; color: #333; margin-top: 3px; }
        .entry-link { font-size: 9pt; color: #1a56db; }
        .entry-gpa { font-size: 9.5pt; color: #555; }
        ul { padding-left: 16px; margin-top: 4px; }
        li { margin-bottom: 2px; line-height: 1.4; font-size: 10pt; }
        .skills-grid { display: flex; flex-direction: column; gap: 3px; }
        .skill-row { font-size: 10pt; }
        .skill-cat { font-weight: 600; }
        .tech-stack { font-size: 9.5pt; color: #555; margin-top: 3px; }
        .summary-text { font-size: 10pt; line-height: 1.5; }
        section { margin-bottom: 4px; }
        @media print { @page { margin: 0.6in; } body { padding: 0; } }
      </style>`

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${fileName}</title>${printStyles}</head><body>${buildResumeHTML(resumeData)}</body></html>`
    const win = window.open('', '_blank', 'width=900,height=700')
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 600)
  }

  // ── DOCX as .doc (Word-compatible HTML) ──
  const handleDownloadDOCX = () => {
    const wordHTML = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8">
        <meta name=ProgId content=Word.Document>
        <meta name=Generator content="Microsoft Word 15">
        <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
        <style>
          body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #111; margin: 1in; }
          h1 { font-size: 18pt; margin-bottom: 4pt; }
          .contact { font-size: 10pt; color: #444; margin-bottom: 2pt; }
          h2 { font-size: 11pt; font-weight: bold; text-transform: uppercase;
               border-bottom: 1pt solid #111; padding-bottom: 2pt; margin: 12pt 0 6pt; }
          .entry { margin-bottom: 8pt; }
          .entry-top { display: flex; justify-content: space-between; }
          .entry-title { font-weight: bold; }
          .entry-dates { color: #555; font-size: 10pt; }
          ul { margin: 3pt 0 0 16pt; padding: 0; }
          li { margin-bottom: 2pt; line-height: 1.4; }
          .skill-row { margin-bottom: 3pt; }
          .skill-cat { font-weight: bold; }
          p { line-height: 1.5; }
        </style>
      </head>
      <body>
        ${buildResumeHTML(resumeData)}
      </body></html>`

    const blob = new Blob(['\ufeff', wordHTML], { type: 'application/msword' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `${fileName}.doc`
    a.click()
    URL.revokeObjectURL(url)
  }

  const resumeHTML = buildResumeHTML(resumeData)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>

        {/* ── Modal Header ── */}
        <div className="modal-header">
          <div className="modal-header-left">
            <FileText size={20} className="modal-header-icon" />
            <div>
              <h2 className="modal-title">Resume Preview</h2>
              <p className="modal-subtitle">
                {jobTitle}{companyName ? ` — ${companyName}` : ''}
              </p>
            </div>
          </div>
          <div className="modal-header-right">
            <button className="download-btn pdf-btn" onClick={handleDownloadPDF}>
              <Download size={15} />
              Download PDF
            </button>
            <button className="download-btn docx-btn" onClick={handleDownloadDOCX}>
              <FileText size={15} />
              Download Word (.doc)
            </button>
            <button className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* ── Resume Preview ── */}
        <div className="modal-body">
          <div className="resume-preview-wrap">
            <div
              className="resume-preview-content"
              dangerouslySetInnerHTML={{ __html: resumeHTML }}
            />
          </div>
        </div>

        {/* ── Modal Footer ── */}
        <div className="modal-footer">
          <p className="modal-footer-note">
            💡 PDF: Opens print dialog — select "Save as PDF". &nbsp;|&nbsp;
            Word: Downloads editable .doc file — open in Microsoft Word or Google Docs.
          </p>
          <div className="modal-footer-actions">
            <button className="download-btn pdf-btn" onClick={handleDownloadPDF}>
              <Download size={15} /> Download PDF
            </button>
            <button className="download-btn docx-btn" onClick={handleDownloadDOCX}>
              <FileText size={15} /> Download Word (.doc)
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default ResumePreviewModal