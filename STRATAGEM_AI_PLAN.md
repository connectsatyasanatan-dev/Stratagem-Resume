# 🛡️ Stratagem AI: The Advanced Career Logistics Plan

## 1. Vision & Market Analysis
In the current recruitment landscape, the **Applicant Tracking System (ATS)** acts as the primary gatekeeper. 
*   **The Problem**: 75% of resumes are auto-rejected by platforms like Workday, Greenhouse, and Lever. Most "Resume Builders" focus on aesthetics (which often breaks ATS) rather than data-parsing compatibility.
*   **The Opportunity**: Stratagem AI will bridge the gap between "Human-Readable" (Premium UI/UX) and "Machine-Readable" (Logistical Precision).

---

## 2. Industry Standard Requirements (ATS Parsing)
To pass 100% of major ATS platforms, Stratagem AI must enforce these core standards:

| Requirement | Industry Standard | Stratagem AI Strategy |
| :--- | :--- | :--- |
| **Hierarchy** | Standard JSON header structure. | Implement a strict "Schema-First" extraction engine. |
| **Fonts** | Arial, Calibri, Helvetica, Georgia. | Dynamic injection of web-safe, parser-friendly fonts. |
| **Layout** | Linear (Single-Column). | Intelligent transformation of multi-column data into linear flows. |
| **Bullet Points** | STAR Method (Situation, Task, Action, Result). | AI agents to rewrite bullets based on JD-specific metrics. |
| **File Format** | PDF/A (Archive-level PDF). | Optimize export engine for PDF/A-1b compatibility. |

---

## 3. The "Stratagem" Technical Architecture

### Phase A: Deep Induction (Parser Accuracy)
*   **Recursive Parsing**: Use `spacy` + Custom LLM prompts to extract structured JSON from raw PDF/DOCX.
*   **Entity Mapping**: Map user experiences to standardized Job Families (O*NET standard) to improve cross-matching.
*   **Date Normalization**: Ensure every date is converted to an ISO-friendly format that parsers can interpret without errors.

### Phase B: Tactical Optimization (The AI Engine)
*   **Latent Semantic Analysis (LSA)**: Identify "Hidden" keywords. (e.g., if a JD asks for "Python," the AI also ensures "Data Structures" and "NumPy" are present).
*   **Contextual Weighting**: prioritize keywords based on their importance in the JD (Title Keywords > Requirements > Preferences).
*   **Style Transformation**: Automatically replace "Weak Verbs" (Worked on, Helped with) with "Power Verbs" (Spearheaded, Architected, Optimized).

### Phase C: Logistics Output (ATS Verification)
*   **The "Double-Blind" Test**: The backend will run the generated PDF through an internal ATS simulator before delivering it to the user.
*   **Keyword Heatmap**: Provide the user with a visual breakdown of where and how keywords were placed.

---

## 4. Implementation Roadmap

### Phase 1: Data Integrity & Stability (**Week 1**)
*   Fix existing migration/database schema errors.
*   Establish a robust Postgres schema for nested resume objects (Work, Education, Skills, Projects).
*   Implement `BaseResume` saving logic with 100% accuracy.

### Phase 2: High-Performance AI Pipeline (**Week 2**)
*   Integrate LLM API (OpenAI/Claude) with structured output (Function Calling).
*   Build the asynchronous Celery pipeline for background resume generation.
*   Implement real-time progress monitoring in the UI.

### Phase 3: The Generation Engine (**Week 3**)
*   Build the `Stratagem-PDF-Engine` (using ReportLab/headless-chrome).
*   Implement clean, single-column export templates.
*   Add multi-format support (PDF, DOCX, TXT).

### Phase 4: Verification & Analytics (**Week 4**)
*   Build the internal ATS Scoring simulator.
*   Implement the History Dashboard with "Match Improvement" analytics.
*   Perform Stress Testing (handling complex formatting, images, and scanning errors).

---

## 5. Technology Stack Summary (Market Leading)
*   **Frontend**: React (Vite) + Framer Motion (Premium UI).
*   **Backend**: FastAPI (Python) - High performance/Asynchronous.
*   **Database**: PostgreSQL + SQLAlchemy (Relational Data Integrity).
*   **Worker**: Celery + Redis (Background processing).
*   **PDF Engine**: Headless Chrome (for CSS-to-PDF accuracy) or ReportLab (for bit-level precision).
*   **AI**: GPT-4o / Claude 3.5 Sonnet (for high-reasoning bullet rewriting).

---

## 🎯 Success Definition
A user uploads a messy, multi-column PDF and provides a JD for a Fortune 500 company. Stratagem AI returns a clean, mathematically optimal, and metric-heavy resume that scores **90%+** on all major ATS simulators in **under 120 seconds**.
