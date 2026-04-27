import uuid
from datetime import datetime
from typing import List, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from app.models.optimization import OptimizationStatus


class CreateOptimizationRequest(BaseModel):
    base_resume_id: uuid.UUID
    job_description: str = Field(min_length=50, max_length=20000)
    job_title: str = Field(min_length=2, max_length=255)
    company_name: str | None = Field(None, max_length=255)


class OptimizationResponse(BaseModel):
    id: uuid.UUID
    status: OptimizationStatus
    job_title: str
    company_name: str | None
    match_score: float | None
    ats_score: float | None
    missing_skills: List[str]
    matching_keywords: List[str]
    jd_analysis: Dict[str, Any] | None
    optimized_resume_data: Dict[str, Any] | None
    ats_issues: List[Dict[str, Any]]
    generation_time_seconds: float | None
    created_at: datetime
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class OptimizationListResponse(BaseModel):
    optimizations: List[OptimizationResponse]
    total: int
    page: int
    per_page: int


class OptimizationStatusResponse(BaseModel):
    status: OptimizationStatus
    progress_percent: int
    progress_message: str
    result: OptimizationResponse | None = None


class JDAnalysisResponse(BaseModel):
    required_skills: List[str]
    preferred_skills: List[str]
    keywords: List[
        Dict[str, Any]
    ]  # [{"word": str, "frequency": int, "importance": float}]
    years_experience: int | None
    education_requirements: List[str]
    certifications: List[str]
    soft_skills: List[str]


class MatchAnalysisResponse(BaseModel):
    match_score: float  # 0-100
    missing_required_skills: List[str]
    matching_keywords: List[str]
    keyword_coverage: float  # 0-100
    recommendations: List[str]


class ATSScoreResponse(BaseModel):
    score: float  # 0-100
    issues: List[Dict[str, Any]]
    # [{"type": "warning|error", "message": str, "section": str, "suggestion": str}]
    recommendations: List[str]
