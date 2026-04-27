import io
import re
import json
from typing import Dict, List, Any
import PyPDF2
import pdfplumber
from docx import Document


class ResumeParserService:
    """
    Resume parser — extracts raw text from PDF/DOCX,
    then uses AI (GitHub Models) to structure it accurately.
    Falls back to regex-based parsing if AI is unavailable.
    """

    async def parse_pdf(self, content: bytes) -> Dict[str, Any]:
        text = self._extract_pdf_text(content)
        return await self._ai_parse(text)

    async def parse_docx(self, content: bytes) -> Dict[str, Any]:
        text = self._extract_docx_text(content)
        return await self._ai_parse(text)

    # ── Text Extraction ────────────────────────────────────────────────────

    def _extract_pdf_text(self, content: bytes) -> str:
        text = ""
        try:
            with pdfplumber.open(io.BytesIO(content)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception:
            try:
                reader = PyPDF2.PdfReader(io.BytesIO(content))
                for page in reader.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
            except Exception:
                raise ValueError("Unable to extract text from PDF")
        return text.strip()

    def _extract_docx_text(self, content: bytes) -> str:
        """
        Extract text from DOCX preserving structure.
        Reads paragraphs AND tables so nothing is missed.
        """
        try:
            doc = Document(io.BytesIO(content))
            parts = []

            for element in doc.element.body:
                tag = element.tag.split("}")[-1]

                if tag == "p":
                    # Normal paragraph
                    para_text = "".join(
                        node.text or ""
                        for node in element.iter()
                        if node.tag.endswith("}t")
                    ).strip()
                    if para_text:
                        parts.append(para_text)

                elif tag == "tbl":
                    # Table — read each cell
                    for row in element.iter(
                        "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}tr"
                    ):
                        row_cells = []
                        for cell in row.iter(
                            "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}tc"
                        ):
                            cell_text = "".join(
                                node.text or ""
                                for node in cell.iter()
                                if node.tag.endswith("}t")
                            ).strip()
                            if cell_text:
                                row_cells.append(cell_text)
                        if row_cells:
                            parts.append(" | ".join(row_cells))

            return "\n".join(parts).strip()
        except Exception as e:
            raise ValueError(f"Unable to extract text from DOCX: {str(e)}")

    # ── AI-Powered Parsing ─────────────────────────────────────────────────

    async def _ai_parse(self, text: str) -> Dict[str, Any]:
        """Use GitHub Models AI to accurately parse resume text into structured JSON."""
        try:
            from openai import AsyncOpenAI
            from app.config import settings

            client = AsyncOpenAI(
                api_key=settings.GITHUB_TOKEN,
                base_url=settings.GITHUB_AI_ENDPOINT,
            )

            system_prompt = """You are an expert resume parser. Extract structured information from the resume text.

Return ONLY a valid JSON object — no explanation, no markdown, no extra text.

JSON structure to return:
{
  "contact_info": {
    "first_name": "",
    "last_name": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin_url": "",
    "github_url": "",
    "portfolio_url": ""
  },
  "professional_summary": "",
  "work_experiences": [
    {
      "id": "1",
      "company": "",
      "title": "",
      "location": "",
      "start_date": "YYYY-MM",
      "end_date": "YYYY-MM or null if current",
      "is_current": false,
      "bullets": ["achievement 1", "achievement 2"]
    }
  ],
  "education": [
    {
      "id": "1",
      "institution": "",
      "degree": "",
      "field_of_study": "",
      "start_date": "YYYY",
      "end_date": "YYYY",
      "gpa": null,
      "achievements": []
    }
  ],
  "skills": [
    {
      "category": "Programming Languages",
      "skills": ["Python", "JavaScript"]
    }
  ],
  "projects": [],
  "certifications": [],
  "languages": []
}

RULES:
- Extract EXACTLY what is written — do not invent or assume anything
- If a field is not present, use null or empty string/array
- For dates use YYYY-MM format for work experience, YYYY for education
- Split skills into logical categories based on what is in the resume
- Each bullet point should be a separate string in the bullets array
- Do NOT duplicate entries — if 3 education entries exist, return exactly 3
- location in contact_info = city/state from the resume header, NOT from work experience"""

            user_prompt = f"""Parse this resume and return structured JSON:

---
{text[:6000]}
---"""

            response = await client.chat.completions.create(
                model=settings.GITHUB_AI_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                max_tokens=3000,
                temperature=0.1,  # Low temperature = more accurate, less creative
            )

            raw = response.choices[0].message.content.strip()

            # Strip markdown code blocks if present
            raw = re.sub(r"^```(?:json)?\s*", "", raw)
            raw = re.sub(r"\s*```$", "", raw)

            parsed = json.loads(raw)
            return self._validate_and_clean(parsed)

        except json.JSONDecodeError:
            # AI returned invalid JSON — fallback to regex
            return self._regex_parse(text)
        except Exception:
            # AI unavailable — fallback to regex
            return self._regex_parse(text)

    # ── Validate & Clean AI Output ─────────────────────────────────────────

    def _validate_and_clean(self, data: Dict) -> Dict:
        """Ensure all required keys exist and types are correct."""

        # Contact info
        ci = data.get("contact_info", {})
        data["contact_info"] = {
            "first_name": str(ci.get("first_name") or ""),
            "last_name": str(ci.get("last_name") or ""),
            "email": str(ci.get("email") or ""),
            "phone": ci.get("phone") or None,
            "location": ci.get("location") or None,
            "linkedin_url": ci.get("linkedin_url") or None,
            "github_url": ci.get("github_url") or None,
            "portfolio_url": ci.get("portfolio_url") or None,
        }

        # Summary
        data["professional_summary"] = data.get("professional_summary") or None

        # Work experiences
        exps = data.get("work_experiences", [])
        cleaned_exps = []
        for i, exp in enumerate(exps):
            if not isinstance(exp, dict):
                continue
            cleaned_exps.append(
                {
                    "id": str(exp.get("id") or i + 1),
                    "company": str(exp.get("company") or ""),
                    "title": str(exp.get("title") or ""),
                    "location": exp.get("location") or None,
                    "start_date": str(exp.get("start_date") or ""),
                    "end_date": exp.get("end_date") or None,
                    "is_current": bool(exp.get("is_current", False)),
                    "bullets": [str(b) for b in (exp.get("bullets") or []) if b],
                }
            )
        data["work_experiences"] = cleaned_exps

        # Education
        edus = data.get("education", [])
        cleaned_edus = []
        for i, edu in enumerate(edus):
            if not isinstance(edu, dict):
                continue
            cleaned_edus.append(
                {
                    "id": str(edu.get("id") or i + 1),
                    "institution": str(edu.get("institution") or ""),
                    "degree": str(edu.get("degree") or ""),
                    "field_of_study": edu.get("field_of_study") or None,
                    "start_date": edu.get("start_date") or None,
                    "end_date": edu.get("end_date") or None,
                    "gpa": edu.get("gpa") or None,
                    "achievements": [
                        str(a) for a in (edu.get("achievements") or []) if a
                    ],
                }
            )
        data["education"] = cleaned_edus

        # Skills
        skills = data.get("skills", [])
        cleaned_skills = []
        for s in skills:
            if not isinstance(s, dict):
                continue
            skill_list = s.get("skills", [])
            if isinstance(skill_list, str):
                skill_list = [x.strip() for x in skill_list.split(",") if x.strip()]
            cleaned_skills.append(
                {
                    "category": str(s.get("category") or "Skills"),
                    "skills": [str(sk) for sk in skill_list if sk],
                }
            )
        data["skills"] = cleaned_skills

        # Optional sections
        data.setdefault("projects", [])
        data.setdefault("certifications", [])
        data.setdefault("languages", [])

        return data

    # ── Regex Fallback ─────────────────────────────────────────────────────

    def _regex_parse(self, text: str) -> Dict[str, Any]:
        """Basic regex fallback when AI is unavailable."""
        lines = [l.strip() for l in text.split("\n") if l.strip()]

        return {
            "contact_info": self._regex_contact(text, lines),
            "professional_summary": self._regex_summary(lines),
            "work_experiences": self._regex_experience(lines),
            "education": self._regex_education(lines),
            "skills": self._regex_skills(lines),
            "projects": [],
            "certifications": [],
            "languages": [],
        }

    def _regex_contact(self, text: str, lines: List[str]) -> Dict:
        ci = {
            "first_name": "",
            "last_name": "",
            "email": "",
            "phone": None,
            "location": None,
            "linkedin_url": None,
            "github_url": None,
            "portfolio_url": None,
        }

        m = re.search(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b", text)
        if m:
            ci["email"] = m.group()

        m = re.search(r"(\+?\d[\d\s\-().]{7,}\d)", text)
        if m:
            ci["phone"] = m.group().strip()

        m = re.search(r"linkedin\.com/in/[\w\-]+", text, re.I)
        if m:
            ci["linkedin_url"] = "https://" + m.group()

        m = re.search(r"github\.com/[\w\-]+", text, re.I)
        if m:
            ci["github_url"] = "https://" + m.group()

        for line in lines[:5]:
            if "@" not in line and len(line.split()) >= 2 and len(line) < 60:
                parts = line.split()
                ci["first_name"] = parts[0]
                ci["last_name"] = " ".join(parts[1:])
                break

        return ci

    def _regex_summary(self, lines: List[str]) -> str:
        keywords = ["summary", "objective", "profile", "about me"]
        for i, line in enumerate(lines):
            if any(k in line.lower() for k in keywords):
                chunk = []
                for j in range(i + 1, min(i + 8, len(lines))):
                    if self._is_header(lines[j]):
                        break
                    chunk.append(lines[j])
                return " ".join(chunk) if chunk else None
        return None

    def _regex_experience(self, lines: List[str]) -> List[Dict]:
        section_start = None
        for i, line in enumerate(lines):
            if re.match(
                r"^(work\s+)?experience|employment|work\s+history", line.lower()
            ):
                section_start = i + 1
                break
        if section_start is None:
            return []

        section_end = len(lines)
        for i in range(section_start, len(lines)):
            if self._is_header(lines[i]) and i > section_start:
                section_end = i
                break

        experiences, current = [], None
        for line in lines[section_start:section_end]:
            if self._is_header(line):
                break
            if line.startswith(("•", "-", "*", "–")):
                if current:
                    current["bullets"].append(line.lstrip("•-*– ").strip())
            elif current is not None:
                current["bullets"].append(line)
            else:
                if current:
                    experiences.append(current)
                current = {
                    "id": str(len(experiences) + 1),
                    "company": "",
                    "title": line,
                    "location": None,
                    "start_date": "",
                    "end_date": None,
                    "is_current": False,
                    "bullets": [],
                }

        if current:
            experiences.append(current)
        return experiences

    def _regex_education(self, lines: List[str]) -> List[Dict]:
        section_start = None
        for i, line in enumerate(lines):
            if re.match(r"^education|academic|qualification", line.lower()):
                section_start = i + 1
                break
        if section_start is None:
            return []

        section_end = len(lines)
        for i in range(section_start, len(lines)):
            if self._is_header(lines[i]) and i > section_start:
                section_end = i
                break

        education, current = [], None
        degree_words = [
            "bachelor",
            "master",
            "b.tech",
            "m.tech",
            "b.e",
            "m.e",
            "bsc",
            "msc",
            "phd",
            "diploma",
            "mba",
            "b.com",
            "m.com",
        ]

        for line in lines[section_start:section_end]:
            if self._is_header(line):
                break
            line_lower = line.lower()

            if any(d in line_lower for d in degree_words):
                if current:
                    education.append(current)
                current = {
                    "id": str(len(education) + 1),
                    "institution": "",
                    "degree": line,
                    "field_of_study": None,
                    "start_date": None,
                    "end_date": None,
                    "gpa": None,
                    "achievements": [],
                }
            elif current and not current["institution"]:
                current["institution"] = line
            elif current:
                # Try to extract year
                year_match = re.search(r"(19|20)\d{2}", line)
                if year_match and not current["end_date"]:
                    current["end_date"] = year_match.group()

        if current:
            education.append(current)
        return education

    def _regex_skills(self, lines: List[str]) -> List[Dict]:
        section_start = None
        for i, line in enumerate(lines):
            if re.match(
                r"^(technical\s+)?skills?|competencies|technologies", line.lower()
            ):
                section_start = i + 1
                break
        if section_start is None:
            return []

        skill_text = []
        for line in lines[section_start : section_start + 15]:
            if self._is_header(line):
                break
            skill_text.append(line)

        all_text = " ".join(skill_text)
        items = [
            s.strip()
            for s in re.split(r"[,;|•\-\*]", all_text)
            if s.strip() and len(s.strip()) > 1
        ]

        if not items:
            return []
        return [{"category": "Technical Skills", "skills": items[:20]}]

    def _is_header(self, line: str) -> bool:
        headers = [
            "experience",
            "education",
            "skills",
            "projects",
            "certifications",
            "languages",
            "summary",
            "objective",
            "achievements",
            "awards",
            "publications",
            "interests",
            "references",
            "volunteer",
        ]
        line_lower = line.lower().strip()
        return (
            any(h in line_lower for h in headers)
            and len(line.split()) <= 4
            and len(line) < 50
        )
