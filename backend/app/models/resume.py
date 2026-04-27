import uuid
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, DateTime, JSON, func, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base


class BaseResume(Base):
    __tablename__ = "base_resumes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False, default="My Resume")
    version_name: Mapped[str] = mapped_column(
        String(100), nullable=False, default="Default"
    )  # e.g., "Technical", "Management"

    # Structured resume data as JSON
    contact_info: Mapped[dict] = mapped_column(JSON, default=dict)
    # { first_name, last_name, email, phone, location, linkedin_url, github_url, portfolio_url }

    professional_summary: Mapped[str | None] = mapped_column(Text, nullable=True)

    work_experiences: Mapped[list] = mapped_column(JSON, default=list)
    # [{ id, company, title, location, start_date, end_date, is_current, bullets: [str] }]

    education: Mapped[list] = mapped_column(JSON, default=list)
    # [{ id, institution, degree, field_of_study, start_date, end_date, gpa, achievements: [str] }]

    skills: Mapped[list] = mapped_column(JSON, default=list)
    # [{ category: "Programming Languages", skills: ["Python", "JavaScript"] }]

    projects: Mapped[list] = mapped_column(JSON, default=list)
    # [{ id, name, description, tech_stack: [str], url, start_date, end_date, bullets: [str] }]

    certifications: Mapped[list] = mapped_column(JSON, default=list)
    # [{ id, name, issuer, issue_date, expiry_date, credential_id, url }]

    languages: Mapped[list] = mapped_column(JSON, default=list)
    # [{ language, proficiency }]

    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship("User", back_populates="base_resumes")
    optimizations: Mapped[list["Optimization"]] = relationship(
        "Optimization", back_populates="base_resume"
    )
