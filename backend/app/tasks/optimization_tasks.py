import asyncio
import time
from datetime import datetime, timezone
from celery import Task
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.tasks.celery_app import celery
from app.database import AsyncSessionLocal
from app.models.optimization import Optimization, OptimizationStatus
from app.models.resume import BaseResume
from app.services.ai_optimizer import AIOptimizer
from app.services.ats_validator import ATSValidator


@celery.task(bind=True, max_retries=3, default_retry_delay=5)
def run_optimization(self, optimization_id: str):
    """
    Async optimization pipeline:
    1. Load optimization + base resume from DB
    2. Run JD analysis (Claude API)
    3. Run match analysis (Claude API)
    4. Run optimization (Claude API)
    5. Run ATS validation
    6. Save results, update status
    """
    return asyncio.run(_run_optimization_async(self, optimization_id))


async def _run_optimization_async(task, optimization_id: str):
    """Async implementation of optimization pipeline"""
    start_time = time.time()

    async with AsyncSessionLocal() as db:
        try:
            # Load optimization record
            result = await db.execute(
                select(Optimization).where(Optimization.id == optimization_id)
            )
            opt = result.scalar_one_or_none()

            if not opt:
                raise ValueError(f"Optimization {optimization_id} not found")

            # Update status to PROCESSING
            opt.status = OptimizationStatus.PROCESSING
            await db.commit()

            # Load base resume
            result = await db.execute(
                select(BaseResume).where(BaseResume.id == opt.base_resume_id)
            )
            base_resume = result.scalar_one_or_none()

            if not base_resume:
                raise ValueError(f"Base resume {opt.base_resume_id} not found")

            # Initialize services
            optimizer = AIOptimizer()
            validator = ATSValidator()

            # Step 1: Analyze JD
            print(f"Analyzing job description for optimization {optimization_id}")
            jd_analysis = await optimizer.analyze_jd(opt.job_description_raw)
            opt.jd_analysis = jd_analysis
            await db.commit()

            # Step 2: Match analysis
            print(f"Running match analysis for optimization {optimization_id}")
            match_result = await optimizer.analyze_match(base_resume, jd_analysis)
            opt.match_score = match_result.get("match_score", 0)
            opt.missing_skills = match_result.get("missing_required_skills", [])
            opt.matching_keywords = match_result.get("matching_keywords", [])
            await db.commit()

            # Step 3: Optimize resume
            print(f"Optimizing resume for optimization {optimization_id}")
            optimized_data = await optimizer.optimize_resume(
                base_resume=base_resume,
                job_title=opt.job_title,
                company_name=opt.company_name or "Target Company",
                jd_analysis=jd_analysis,
                match_analysis=match_result,
            )
            opt.optimized_resume_data = optimized_data
            await db.commit()

            # Step 4: ATS validation
            print(f"Running ATS validation for optimization {optimization_id}")
            ats_result = validator.validate_ats_compliance(optimized_data)
            opt.ats_score = ats_result["score"]
            opt.ats_issues = ats_result["issues"]

            # Complete
            opt.status = OptimizationStatus.COMPLETED
            opt.generation_time_seconds = time.time() - start_time
            opt.completed_at = datetime.now(timezone.utc)
            await db.commit()

            print(
                f"Optimization {optimization_id} completed successfully in {opt.generation_time_seconds:.2f}s"
            )
            return {"status": "completed", "optimization_id": optimization_id}

        except Exception as e:
            print(f"Optimization {optimization_id} failed: {str(e)}")

            # Update status to FAILED
            try:
                opt.status = OptimizationStatus.FAILED
                opt.error_message = str(e)
                opt.generation_time_seconds = time.time() - start_time
                await db.commit()
            except Exception as db_error:
                print(f"Failed to update optimization status: {str(db_error)}")

            # Retry the task
            if task.request.retries < task.max_retries:
                print(
                    f"Retrying optimization {optimization_id} (attempt {task.request.retries + 1})"
                )
                raise task.retry(exc=e, countdown=5 * (task.request.retries + 1))
            else:
                print(f"Max retries exceeded for optimization {optimization_id}")
                return {"status": "failed", "error": str(e)}
