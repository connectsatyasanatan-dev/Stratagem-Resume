import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict, field_validator


class ContactInfo(BaseModel):
    first_name: str = ""
    last_name: str = ""
    email: str = ""
    phone: str | None = None
    location: str | None = None
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None


class WorkExperience(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company: str = ""
    title: str = ""
    location: str | None = None
    start_date: str = ""  # free-form string — YYYY-MM or YYYY-MM-DD
    end_date: str | None = None
    is_current: bool = False
    bullets: List[str] = Field(default_factory=list)


class Education(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    institution: str = ""
    degree: str = ""
    field_of_study: str | None = None
    start_date: str | None = None  # free-form string
    end_date: str | None = None
    gpa: float | None = None
    achievements: List[str] = Field(default_factory=list)


class SkillCategory(BaseModel):
    category: str = ""
    skills: List[str] = Field(default_factory=list)

    @field_validator("skills", mode="before")
    @classmethod
    def parse_skills(cls, v):
        # Accept comma-separated string OR list
        if isinstance(v, str):
            return [s.strip() for s in v.split(",") if s.strip()]
        return v or []


class Project(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    description: str = ""
    tech_stack: List[str] = Field(default_factory=list)
    url: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    bullets: List[str] = Field(default_factory=list)


class Certification(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = ""
    issuer: str = ""
    issue_date: str | None = None
    expiry_date: str | None = None
    credential_id: str | None = None
    url: str | None = None


class Language(BaseModel):
    language: str = ""
    proficiency: str = ""


class CreateResumeRequest(BaseModel):
    title: str = Field(default="My Resume", max_length=255)
    version_name: str = Field(default="Default", max_length=100)
    contact_info: ContactInfo
    professional_summary: str | None = Field(None, max_length=2000)
    work_experiences: List[WorkExperience] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    skills: List[SkillCategory] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)
    certifications: List[Certification] = Field(default_factory=list)
    languages: List[Language] = Field(default_factory=list)


class UpdateResumeRequest(BaseModel):
    title: str | None = None
    version_name: str | None = None
    contact_info: ContactInfo | None = None
    professional_summary: str | None = None
    work_experiences: List[WorkExperience] | None = None
    education: List[Education] | None = None
    skills: List[SkillCategory] | None = None
    projects: List[Project] | None = None
    certifications: List[Certification] | None = None
    languages: List[Language] | None = None


class ResumeResponse(BaseModel):
    id: uuid.UUID
    title: str
    version_name: str
    contact_info: Dict[str, Any]
    professional_summary: str | None
    work_experiences: List[Dict[str, Any]]
    education: List[Dict[str, Any]]
    skills: List[Dict[str, Any]]
    projects: List[Dict[str, Any]]
    certifications: List[Dict[str, Any]]
    languages: List[Dict[str, Any]]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ResumeListResponse(BaseModel):
    resumes: List[ResumeResponse]
    total: int
    page: int
    per_page: int


class ParsedResumeData(BaseModel):
    """Flexible schema for AI-parsed resume — accepts raw dicts from parser."""

    contact_info: Dict[str, Any] = Field(default_factory=dict)
    professional_summary: str | None = None
    work_experiences: List[Dict[str, Any]] = Field(default_factory=list)
    education: List[Dict[str, Any]] = Field(default_factory=list)
    skills: List[Dict[str, Any]] = Field(default_factory=list)
    projects: List[Dict[str, Any]] = Field(default_factory=list)
    certifications: List[Dict[str, Any]] = Field(default_factory=list)
    languages: List[Dict[str, Any]] = Field(default_factory=list)
