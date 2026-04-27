import uuid
from datetime import datetime
from sqlalchemy import (
    String,
    Text,
    ForeignKey,
    DateTime,
    JSON,
    Float,
    Integer,
    Enum as SAEnum,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import enum
from app.database import Base


class OptimizationStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class Optimization(Base):
    __tablename__ = "optimizations"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    base_resume_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("base_resumes.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Job description data
    job_title: Mapped[str] = mapped_column(String(255), nullable=False)
    company_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    job_description_raw: Mapped[str] = mapped_column(Text, nullable=False)
    jd_analysis: Mapped[dict] = mapped_column(JSON, default=dict)
    # { required_skills, preferred_skills, keywords: [{word, frequency, importance}], years_exp, education_req, certifications, soft_skills }

    # Match analysis
    match_score: Mapped[float | None] = mapped_column(Float, nullable=True)  # 0-100
    missing_skills: Mapped[list] = mapped_column(JSON, default=list)
    matching_keywords: Mapped[list] = mapped_column(JSON, default=list)

    # Generated resume
    status: Mapped[OptimizationStatus] = mapped_column(
        SAEnum(OptimizationStatus), default=OptimizationStatus.PENDING
    )
    optimized_resume_data: Mapped[dict | None] = mapped_column(
        JSON, nullable=True
    )  # same structure as BaseResume
    ats_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    ats_issues: Mapped[list] = mapped_column(JSON, default=list)

    # Metadata
    celery_task_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    generation_time_seconds: Mapped[float | None] = mapped_column(Float, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    user: Mapped["User"] = relationship("User", back_populates="optimizations")
    base_resume: Mapped["BaseResume"] = relationship(
        "BaseResume", back_populates="optimizations"
    )
