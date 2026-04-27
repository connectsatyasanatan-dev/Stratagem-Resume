import json
from openai import AsyncOpenAI
from typing import Dict, Any
from app.config import settings
from app.models.resume import BaseResume
from app.core.exceptions import AIServiceError


class AIOptimizer:
    """AI-powered resume optimization using GitHub Models API (free tier)"""

    def __init__(self):
        # GitHub Models uses an OpenAI-compatible endpoint
        self.client = AsyncOpenAI(
            api_key=settings.GITHUB_TOKEN,
            base_url=settings.GITHUB_AI_ENDPOINT,
        )
        self.model = settings.GITHUB_AI_MODEL

    async def analyze_jd(self, job_description: str) -> Dict[str, Any]:
        """Analyze job description to extract requirements and keywords"""

        system_prompt = """You are an expert ATS (Applicant Tracking System) analyst. Analyze the job description and extract structured information.

Return ONLY a valid JSON object with this exact structure (no extra text):
{
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill1", "skill2"],
  "keywords": [
    {"word": "keyword", "frequency": 3, "importance": 0.9}
  ],
  "years_experience": 3,
  "education_requirements": ["Bachelor's degree"],
  "certifications": ["AWS"],
  "soft_skills": ["leadership", "communication"],
  "role_type": "individual_contributor",
  "industry": "technology"
}"""

        user_prompt = f"Analyze this job description and return structured JSON:\n\n{job_description}"

        try:
            response = await self._call_github_ai(system_prompt, user_prompt)
            return self._parse_json_response(response)
        except Exception as e:
            raise AIServiceError(f"Failed to analyze job description: {str(e)}")

    async def analyze_match(
        self, base_resume: BaseResume, jd_analysis: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Analyze how well the resume matches the job requirements"""

        system_prompt = """You are an expert resume matcher. Compare the resume against job requirements and return ONLY a valid JSON object (no extra text):
{
  "match_score": 75.5,
  "missing_required_skills": ["skill1"],
  "matching_keywords": ["keyword1"],
  "keyword_coverage": 65.0,
  "experience_match": "meets",
  "education_match": "meets",
  "recommendations": ["Add more Python experience"]
}

Scoring: required skills 40%, keyword presence 30%, experience 20%, education 10%."""

        resume_text = self._resume_to_text(base_resume)

        user_prompt = f"""Job Requirements:
{json.dumps(jd_analysis, indent=2)}

Candidate Resume:
{resume_text}

Return match analysis as JSON."""

        try:
            response = await self._call_github_ai(system_prompt, user_prompt)
            return self._parse_json_response(response)
        except Exception as e:
            raise AIServiceError(f"Failed to analyze match: {str(e)}")

    async def optimize_resume(
        self,
        base_resume: BaseResume,
        job_title: str,
        company_name: str,
        jd_analysis: Dict[str, Any],
        match_analysis: Dict[str, Any],
    ) -> Dict[str, Any]:
        """Generate optimized resume content"""

        system_prompt = """You are an expert ATS resume optimization specialist.

ABSOLUTE RULES — NEVER VIOLATE:
1. NEVER fabricate experience, skills, or achievements
2. NEVER add technologies not in the original resume
3. NEVER change job titles, company names, or dates
4. NEVER add fake metrics or numbers
5. ONLY rewrite existing content with better keywords and phrasing

Your task:
- Rewrite bullet points using job-relevant keywords (same meaning, better phrasing)
- Use strong action verbs matching the job description
- Optimize keyword density without stuffing
- Improve professional summary with relevant terms
- Return the complete resume in the EXACT same JSON structure as input — no extra text."""

        resume_data = {
            "contact_info": base_resume.contact_info,
            "professional_summary": base_resume.professional_summary,
            "work_experiences": base_resume.work_experiences,
            "education": base_resume.education,
            "skills": base_resume.skills,
            "projects": base_resume.projects,
            "certifications": base_resume.certifications,
            "languages": base_resume.languages,
        }

        user_prompt = f"""Target Role: {job_title} at {company_name}

Job Analysis:
{json.dumps(jd_analysis, indent=2)}

Match Analysis:
{json.dumps(match_analysis, indent=2)}

Original Resume:
{json.dumps(resume_data, indent=2)}

Return the optimized resume as JSON in the exact same structure."""

        try:
            response = await self._call_github_ai(
                system_prompt, user_prompt, max_tokens=4096
            )
            return self._parse_json_response(response)
        except Exception as e:
            raise AIServiceError(f"Failed to optimize resume: {str(e)}")

    async def _call_github_ai(
        self,
        system_prompt: str,
        user_prompt: str,
        max_tokens: int = 2048,
        temperature: float = 0.3,
    ) -> str:
        """Make API call to GitHub Models (OpenAI-compatible)"""
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                max_tokens=max_tokens,
                temperature=temperature,
            )
            return response.choices[0].message.content
        except Exception as e:
            raise AIServiceError(f"GitHub AI API error: {str(e)}")

    def _parse_json_response(self, response: str) -> Dict[str, Any]:
        """Extract and parse JSON from AI response"""
        if not response:
            raise AIServiceError("Empty response from AI service")

        # Try direct parse first
        try:
            return json.loads(response.strip())
        except json.JSONDecodeError:
            pass

        # Extract JSON block if wrapped in markdown or extra text
        start = response.find("{")
        end = response.rfind("}") + 1
        if start != -1 and end > start:
            try:
                return json.loads(response[start:end])
            except json.JSONDecodeError as e:
                raise AIServiceError(f"Failed to parse AI response as JSON: {str(e)}")

        raise AIServiceError("No valid JSON found in AI response")

    def _resume_to_text(self, resume: BaseResume) -> str:
        """Convert resume model to plain text for AI context"""
        parts = []

        contact = resume.contact_info or {}
        name = f"{contact.get('first_name', '')} {contact.get('last_name', '')}".strip()
        if name:
            parts.append(f"Name: {name}")
        if contact.get("email"):
            parts.append(f"Email: {contact['email']}")

        if resume.professional_summary:
            parts.append(f"\nSUMMARY:\n{resume.professional_summary}")

        if resume.work_experiences:
            parts.append("\nWORK EXPERIENCE:")
            for exp in resume.work_experiences:
                parts.append(f"\n{exp.get('title', '')} at {exp.get('company', '')}")
                parts.append(
                    f"{exp.get('start_date', '')} - {exp.get('end_date', 'Present')}"
                )
                for bullet in exp.get("bullets", []):
                    parts.append(f"• {bullet}")

        if resume.education:
            parts.append("\nEDUCATION:")
            for edu in resume.education:
                parts.append(
                    f"{edu.get('degree', '')} in {edu.get('field_of_study', '')} — {edu.get('institution', '')}"
                )

        if resume.skills:
            parts.append("\nSKILLS:")
            for cat in resume.skills:
                parts.append(
                    f"{cat.get('category', '')}: {', '.join(cat.get('skills', []))}"
                )

        return "\n".join(parts)
