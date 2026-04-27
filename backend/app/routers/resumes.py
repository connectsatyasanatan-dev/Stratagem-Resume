import uuid
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.models.resume import BaseResume
from app.schemas.resume import (
    CreateResumeRequest,
    UpdateResumeRequest,
    ResumeResponse,
    ResumeListResponse,
    ParsedResumeData,
)
from app.schemas.auth import MessageResponse
from app.dependencies import get_verified_user
from app.core.exceptions import NotFoundError, ValidationError
from app.services.resume_parser import ResumeParserService

router = APIRouter()


@router.get("", response_model=ResumeListResponse)
async def list_resumes(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """List user's base resumes with pagination"""
    offset = (page - 1) * per_page

    # Get total count
    count_result = await db.execute(
        select(func.count(BaseResume.id))
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
    )
    total = count_result.scalar()

    # Get resumes
    result = await db.execute(
        select(BaseResume)
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
        .order_by(BaseResume.updated_at.desc())
        .offset(offset)
        .limit(per_page)
    )
    resumes = result.scalars().all()

    return ResumeListResponse(
        resumes=[ResumeResponse.model_validate(resume) for resume in resumes],
        total=total,
        page=page,
        per_page=per_page,
    )


@router.post("", response_model=ResumeResponse)
async def create_resume(
    request: CreateResumeRequest,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new base resume"""
    resume = BaseResume(
        user_id=current_user.id,
        title=request.title,
        version_name=request.version_name,
        contact_info=request.contact_info.model_dump(),
        professional_summary=request.professional_summary,
        work_experiences=[exp.model_dump() for exp in request.work_experiences],
        education=[edu.model_dump() for edu in request.education],
        skills=[skill.model_dump() for skill in request.skills],
        projects=[proj.model_dump() for proj in request.projects],
        certifications=[cert.model_dump() for cert in request.certifications],
        languages=[lang.model_dump() for lang in request.languages],
    )

    db.add(resume)
    await db.commit()
    await db.refresh(resume)

    return ResumeResponse.model_validate(resume)


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific resume"""
    result = await db.execute(
        select(BaseResume)
        .where(BaseResume.id == resume_id)
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise NotFoundError("Resume")

    return ResumeResponse.model_validate(resume)


@router.put("/{resume_id}", response_model=ResumeResponse)
async def update_resume(
    resume_id: uuid.UUID,
    request: UpdateResumeRequest,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a resume"""
    result = await db.execute(
        select(BaseResume)
        .where(BaseResume.id == resume_id)
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise NotFoundError("Resume")

    # Update fields
    update_data = request.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field in [
            "work_experiences",
            "education",
            "skills",
            "projects",
            "certifications",
            "languages",
        ]:
            # Convert Pydantic models to dicts for JSON fields
            if value is not None:
                setattr(
                    resume,
                    field,
                    [
                        item.model_dump() if hasattr(item, "model_dump") else item
                        for item in value
                    ],
                )
        elif field == "contact_info" and value is not None:
            setattr(
                resume,
                field,
                value.model_dump() if hasattr(value, "model_dump") else value,
            )
        else:
            setattr(resume, field, value)

    await db.commit()
    await db.refresh(resume)

    return ResumeResponse.model_validate(resume)


@router.delete("/{resume_id}", response_model=MessageResponse)
async def delete_resume(
    resume_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Soft delete a resume"""
    result = await db.execute(
        select(BaseResume)
        .where(BaseResume.id == resume_id)
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
    )
    resume = result.scalar_one_or_none()

    if not resume:
        raise NotFoundError("Resume")

    resume.is_active = False
    await db.commit()

    return MessageResponse(message="Resume deleted successfully")


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...), current_user: User = Depends(get_verified_user)
):
    """Upload and parse a PDF or DOCX resume.
    Returns raw parsed dict — no strict schema validation on output.
    """
    from fastapi.responses import JSONResponse

    allowed_types = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]
    allowed_extensions = [".pdf", ".docx"]

    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if file.content_type not in allowed_types and ext not in allowed_extensions:
        raise ValidationError("Only PDF and DOCX files are supported")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise ValidationError("File size must be less than 5MB")

    is_pdf = file.content_type == "application/pdf" or ext == ".pdf"

    parser = ResumeParserService()
    try:
        if is_pdf:
            parsed_data = await parser.parse_pdf(content)
        else:
            parsed_data = await parser.parse_docx(content)

        # Return raw dict — frontend handles the data directly
        return JSONResponse(content=parsed_data)

    except Exception as e:
        raise ValidationError(f"Failed to parse resume: {str(e)}")
