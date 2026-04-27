from typing import Dict, List, Any


class ATSValidator:
    """Service for validating ATS compliance of resumes"""

    def validate_ats_compliance(self, resume_data: Dict[str, Any]) -> Dict[str, Any]:
        """Validate resume for ATS compliance and return score with issues"""

        issues = []
        score = 100.0

        # Check contact information
        contact_info = resume_data.get("contact_info", {})
        if not contact_info.get("first_name") or not contact_info.get("last_name"):
            issues.append(
                {
                    "type": "error",
                    "message": "Missing name information",
                    "section": "contact_info",
                    "suggestion": "Ensure first and last name are clearly provided",
                }
            )
            score -= 10

        if not contact_info.get("email"):
            issues.append(
                {
                    "type": "error",
                    "message": "Missing email address",
                    "section": "contact_info",
                    "suggestion": "Include a professional email address",
                }
            )
            score -= 10

        if not contact_info.get("phone"):
            issues.append(
                {
                    "type": "warning",
                    "message": "Missing phone number",
                    "section": "contact_info",
                    "suggestion": "Include a phone number for better contact options",
                }
            )
            score -= 5

        # Check professional summary
        summary = resume_data.get("professional_summary")
        if not summary:
            issues.append(
                {
                    "type": "warning",
                    "message": "Missing professional summary",
                    "section": "professional_summary",
                    "suggestion": "Add a brief professional summary to highlight key qualifications",
                }
            )
            score -= 5
        elif len(summary.split()) < 20:
            issues.append(
                {
                    "type": "warning",
                    "message": "Professional summary too short",
                    "section": "professional_summary",
                    "suggestion": "Expand summary to 20-50 words for better impact",
                }
            )
            score -= 3

        # Check work experience
        work_experiences = resume_data.get("work_experiences", [])
        if not work_experiences:
            issues.append(
                {
                    "type": "error",
                    "message": "No work experience provided",
                    "section": "work_experiences",
                    "suggestion": "Include relevant work experience with bullet points",
                }
            )
            score -= 20
        else:
            for i, exp in enumerate(work_experiences):
                if not exp.get("company") or not exp.get("title"):
                    issues.append(
                        {
                            "type": "error",
                            "message": f"Missing company or title in experience {i+1}",
                            "section": "work_experiences",
                            "suggestion": "Ensure all experiences have company name and job title",
                        }
                    )
                    score -= 5

                bullets = exp.get("bullets", [])
                if not bullets:
                    issues.append(
                        {
                            "type": "warning",
                            "message": f"No bullet points for experience {i+1}",
                            "section": "work_experiences",
                            "suggestion": "Add 2-4 bullet points describing achievements and responsibilities",
                        }
                    )
                    score -= 3
                elif len(bullets) > 6:
                    issues.append(
                        {
                            "type": "warning",
                            "message": f"Too many bullet points in experience {i+1}",
                            "section": "work_experiences",
                            "suggestion": "Limit to 4-6 bullet points per role for better readability",
                        }
                    )
                    score -= 2

                # Check for quantified achievements
                quantified_bullets = [
                    b for b in bullets if any(char.isdigit() for char in b)
                ]
                if len(quantified_bullets) == 0 and len(bullets) > 0:
                    issues.append(
                        {
                            "type": "warning",
                            "message": f"No quantified achievements in experience {i+1}",
                            "section": "work_experiences",
                            "suggestion": "Include numbers, percentages, or metrics where possible",
                        }
                    )
                    score -= 2

        # Check education
        education = resume_data.get("education", [])
        if not education:
            issues.append(
                {
                    "type": "warning",
                    "message": "No education information provided",
                    "section": "education",
                    "suggestion": "Include relevant education, certifications, or training",
                }
            )
            score -= 5

        # Check skills
        skills = resume_data.get("skills", [])
        if not skills:
            issues.append(
                {
                    "type": "warning",
                    "message": "No skills section provided",
                    "section": "skills",
                    "suggestion": "Include a skills section with relevant technical and soft skills",
                }
            )
            score -= 10
        else:
            total_skills = sum(len(skill_cat.get("skills", [])) for skill_cat in skills)
            if total_skills < 5:
                issues.append(
                    {
                        "type": "warning",
                        "message": "Too few skills listed",
                        "section": "skills",
                        "suggestion": "Include 8-15 relevant skills for better keyword matching",
                    }
                )
                score -= 5
            elif total_skills > 25:
                issues.append(
                    {
                        "type": "warning",
                        "message": "Too many skills listed",
                        "section": "skills",
                        "suggestion": "Focus on most relevant skills (8-15) to avoid keyword stuffing",
                    }
                )
                score -= 3

        # Check for ATS-friendly formatting issues
        self._check_formatting_issues(resume_data, issues, score)

        # Ensure score doesn't go below 0
        score = max(0, score)

        return {"score": round(score, 1), "issues": issues}

    def _check_formatting_issues(
        self, resume_data: Dict[str, Any], issues: List[Dict], score: float
    ) -> float:
        """Check for common ATS formatting issues"""

        # Check for personal pronouns (should be avoided in resumes)
        all_text = self._extract_all_text(resume_data)
        pronouns = ["I ", " I ", "me ", "my ", "myself"]
        if any(pronoun in all_text.lower() for pronoun in pronouns):
            issues.append(
                {
                    "type": "warning",
                    "message": "Personal pronouns detected",
                    "section": "formatting",
                    "suggestion": "Remove personal pronouns (I, me, my) for professional tone",
                }
            )
            score -= 3

        # Check for appropriate action verbs
        weak_verbs = ["responsible for", "duties included", "worked on"]
        if any(verb in all_text.lower() for verb in weak_verbs):
            issues.append(
                {
                    "type": "warning",
                    "message": "Weak action verbs detected",
                    "section": "formatting",
                    "suggestion": "Use strong action verbs (managed, developed, implemented, achieved)",
                }
            )
            score -= 2

        return score

    def _extract_all_text(self, resume_data: Dict[str, Any]) -> str:
        """Extract all text content from resume for analysis"""
        text_parts = []

        # Professional summary
        if resume_data.get("professional_summary"):
            text_parts.append(resume_data["professional_summary"])

        # Work experience bullets
        for exp in resume_data.get("work_experiences", []):
            text_parts.extend(exp.get("bullets", []))

        # Project descriptions
        for project in resume_data.get("projects", []):
            if project.get("description"):
                text_parts.append(project["description"])
            text_parts.extend(project.get("bullets", []))

        return " ".join(text_parts)
