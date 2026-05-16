import uuid
import hashlib
import asyncio
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, Query, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db, AsyncSessionLocal
from app.models.user import User
from app.models.resume import BaseResume
from app.models.optimization import Optimization, OptimizationStatus
from app.schemas.optimization import (
    CreateOptimizationRequest,
    OptimizationResponse,
    OptimizationListResponse,
    OptimizationStatusResponse,
    ATSScoreResponse,
)
from app.schemas.auth import MessageResponse
from app.dependencies import get_verified_user
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter()


async def run_optimization_background(optimization_id: str):
    """Run optimization directly in background — no Celery needed."""
    import time

    start_time = time.time()

    async with AsyncSessionLocal() as db:
        try:
            # Load optimization
            result = await db.execute(
                select(Optimization).where(Optimization.id == optimization_id)
            )
            opt = result.scalar_one_or_none()
            if not opt:
                return

            # Load base resume
            result = await db.execute(
                select(BaseResume).where(BaseResume.id == opt.base_resume_id)
            )
            base_resume = result.scalar_one_or_none()
            if not base_resume:
                opt.status = OptimizationStatus.FAILED
                opt.error_message = "Base resume not found"
                await db.commit()
                return

            # Mark as processing
            opt.status = OptimizationStatus.PROCESSING
            await db.commit()

            from app.services.ai_optimizer import AIOptimizer
            from app.services.ats_validator import ATSValidator

            optimizer = AIOptimizer()
            validator = ATSValidator()

            # Step 1 — Analyze JD
            jd_analysis = await optimizer.analyze_jd(opt.job_description_raw)
            opt.jd_analysis = jd_analysis
            await db.commit()

            # Step 2 — Match analysis
            match_result = await optimizer.analyze_match(base_resume, jd_analysis)
            opt.match_score = match_result.get("match_score", 0)
            opt.missing_skills = match_result.get("missing_required_skills", [])
            opt.matching_keywords = match_result.get("matching_keywords", [])
            await db.commit()

            # Step 3 — Optimize resume
            optimized_data = await optimizer.optimize_resume(
                base_resume=base_resume,
                job_title=opt.job_title,
                company_name=opt.company_name or "Target Company",
                jd_analysis=jd_analysis,
                match_analysis=match_result,
            )
            opt.optimized_resume_data = optimized_data
            await db.commit()

            # Step 4 — ATS validation
            ats_result = validator.validate_ats_compliance(optimized_data)
            opt.ats_score = ats_result["score"]
            opt.ats_issues = ats_result["issues"]

            # Done
            opt.status = OptimizationStatus.COMPLETED
            opt.generation_time_seconds = time.time() - start_time
            opt.completed_at = datetime.now(timezone.utc)
            await db.commit()

        except Exception as e:
            import logging
            logging.error(f"Optimization failed: {str(e)}")
            try:
                opt.status = OptimizationStatus.FAILED
                opt.error_message = "The AI was unable to process this request. Please check the job description format and try again."
                await db.commit()
            except Exception:
                pass


@router.post("", response_model=dict)
async def create_optimization(
    request: CreateOptimizationRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Start a new resume optimization"""
    result = await db.execute(
        select(BaseResume)
        .where(BaseResume.id == request.base_resume_id)
        .where(BaseResume.user_id == current_user.id)
        .where(BaseResume.is_active == True)
    )
    base_resume = result.scalar_one_or_none()
    if not base_resume:
        raise NotFoundError("Base resume")

    # Create optimization record
    optimization = Optimization(
        user_id=current_user.id,
        base_resume_id=request.base_resume_id,
        job_title=request.job_title,
        company_name=request.company_name,
        job_description_raw=request.job_description,
        status=OptimizationStatus.PENDING,
    )
    db.add(optimization)
    await db.commit()
    await db.refresh(optimization)

    # Run in background — no Celery needed
    background_tasks.add_task(run_optimization_background, str(optimization.id))

    return {
        "optimization_id": str(optimization.id),
        "status": "pending",
        "estimated_time": 30,
    }


@router.get("", response_model=OptimizationListResponse)
async def list_optimizations(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=50),
    search: str | None = Query(None),
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """List user's optimization history"""
    offset = (page - 1) * per_page

    # Build query filters
    conditions = [Optimization.user_id == current_user.id]
    if search:
        search_pattern = f"%{search}%"
        conditions.append(
            Optimization.job_title.ilike(search_pattern) | 
            Optimization.company_name.ilike(search_pattern)
        )

    # Get total count
    count_result = await db.execute(
        select(func.count(Optimization.id)).where(*conditions)
    )
    total = count_result.scalar()

    # Get optimizations
    result = await db.execute(
        select(Optimization)
        .where(*conditions)
        .order_by(Optimization.created_at.desc())
        .offset(offset)
        .limit(per_page)
    )
    optimizations = result.scalars().all()

    return OptimizationListResponse(
        optimizations=[
            OptimizationResponse.model_validate(opt) for opt in optimizations
        ],
        total=total,
        page=page,
        per_page=per_page,
    )


@router.get("/{optimization_id}", response_model=OptimizationResponse)
async def get_optimization(
    optimization_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Get optimization details"""
    result = await db.execute(
        select(Optimization)
        .where(Optimization.id == optimization_id)
        .where(Optimization.user_id == current_user.id)
    )
    optimization = result.scalar_one_or_none()

    if not optimization:
        raise NotFoundError("Optimization")

    return OptimizationResponse.model_validate(optimization)


@router.get("/{optimization_id}/status", response_model=OptimizationStatusResponse)
async def get_optimization_status(
    optimization_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Poll optimization status for real-time updates"""
    result = await db.execute(
        select(Optimization)
        .where(Optimization.id == optimization_id)
        .where(Optimization.user_id == current_user.id)
    )
    optimization = result.scalar_one_or_none()

    if not optimization:
        raise NotFoundError("Optimization")

    # Calculate progress
    progress_percent = 0
    progress_message = "Queued for processing..."

    if optimization.status == OptimizationStatus.PENDING:
        progress_percent = 0
        progress_message = "Queued for processing..."
    elif optimization.status == OptimizationStatus.PROCESSING:
        if not optimization.jd_analysis:
            progress_percent = 20
            progress_message = "Analyzing job description..."
        elif optimization.match_score is None:
            progress_percent = 50
            progress_message = "Matching your skills..."
        elif not optimization.optimized_resume_data:
            progress_percent = 75
            progress_message = "Rewriting your resume..."
        elif optimization.ats_score is None:
            progress_percent = 90
            progress_message = "Running ATS validation..."
    elif optimization.status == OptimizationStatus.COMPLETED:
        progress_percent = 100
        progress_message = "Complete!"
    elif optimization.status == OptimizationStatus.FAILED:
        progress_percent = 0
        progress_message = f"Failed: {optimization.error_message or 'Unknown error'}"

    return OptimizationStatusResponse(
        status=optimization.status,
        progress_percent=progress_percent,
        progress_message=progress_message,
        result=(
            OptimizationResponse.model_validate(optimization)
            if optimization.status == OptimizationStatus.COMPLETED
            else None
        ),
    )


@router.get("/{optimization_id}/ats-score", response_model=ATSScoreResponse)
async def get_ats_score(
    optimization_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Get detailed ATS compliance report"""
    result = await db.execute(
        select(Optimization)
        .where(Optimization.id == optimization_id)
        .where(Optimization.user_id == current_user.id)
    )
    optimization = result.scalar_one_or_none()

    if not optimization:
        raise NotFoundError("Optimization")

    if optimization.status != OptimizationStatus.COMPLETED:
        raise ValidationError("Optimization not completed yet")

    return ATSScoreResponse(
        score=optimization.ats_score or 0,
        issues=optimization.ats_issues,
        recommendations=[
            "Use standard section headers (Experience, Education, Skills)",
            "Avoid tables, text boxes, and graphics",
            "Use standard fonts (Arial, Calibri, Times New Roman)",
            "Include relevant keywords from the job description",
            "Use bullet points for achievements",
            "Save as PDF/A format for best compatibility",
        ],
    )


@router.delete("/{optimization_id}", response_model=MessageResponse)
async def delete_optimization(
    optimization_id: uuid.UUID,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an optimization"""
    result = await db.execute(
        select(Optimization)
        .where(Optimization.id == optimization_id)
        .where(Optimization.user_id == current_user.id)
    )
    optimization = result.scalar_one_or_none()

    if not optimization:
        raise NotFoundError("Optimization")

    await db.delete(optimization)
    await db.commit()

    return MessageResponse(message="Optimization deleted successfully")
