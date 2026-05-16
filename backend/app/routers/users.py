from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserResponse, UpdateUserRequest, ChangePasswordRequest
from app.schemas.auth import MessageResponse
from app.dependencies import get_current_user, get_verified_user
from app.core.security import verify_password, get_password_hash
from app.core.exceptions import ValidationError, ConflictError

router = APIRouter()


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return UserResponse.model_validate(current_user)


@router.get("/me/stats")
async def get_user_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Aggregated stats for the dashboard — total runs, avg/best match score."""
    from app.models.optimization import Optimization, OptimizationStatus

    # Total completed optimizations
    total_result = await db.execute(
        select(func.count(Optimization.id)).where(
            Optimization.user_id == current_user.id,
            Optimization.status == OptimizationStatus.COMPLETED,
        )
    )
    total = total_result.scalar() or 0

    # Average and best match score (completed only)
    scores_result = await db.execute(
        select(
            func.avg(Optimization.match_score),
            func.max(Optimization.match_score),
        ).where(
            Optimization.user_id == current_user.id,
            Optimization.status == OptimizationStatus.COMPLETED,
        )
    )
    avg_score, best_score = scores_result.one()

    # Average AI generation time
    time_result = await db.execute(
        select(func.avg(Optimization.generation_time_seconds)).where(
            Optimization.user_id == current_user.id,
            Optimization.status == OptimizationStatus.COMPLETED,
        )
    )
    avg_time = time_result.scalar() or 0

    return {
        "total_optimizations": total,
        "avg_match_score": round(float(avg_score or 0), 1),
        "best_match_score": round(float(best_score or 0), 1),
        "avg_generation_seconds": round(float(avg_time or 0), 1),
    }


@router.put("/me", response_model=UserResponse)
async def update_current_user(
    request: UpdateUserRequest,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Update current user information"""
    update_data = request.model_dump(exclude_unset=True)

    # Check email uniqueness if email is being updated
    if "email" in update_data and update_data["email"] != current_user.email:
        result = await db.execute(
            select(User).where(User.email == update_data["email"])
        )
        if result.scalar_one_or_none():
            raise ConflictError("Email already in use")

        # TODO: Send email verification for new email
        # For now, require re-verification
        current_user.is_verified = False

    # Update user fields
    for field, value in update_data.items():
        setattr(current_user, field, value)

    await db.commit()
    await db.refresh(current_user)

    return UserResponse.model_validate(current_user)


@router.post("/change-password", response_model=MessageResponse)
async def change_password(
    request: ChangePasswordRequest,
    current_user: User = Depends(get_verified_user),
    db: AsyncSession = Depends(get_db),
):
    """Change user password"""
    # Verify current password
    if not verify_password(request.current_password, current_user.hashed_password):
        raise ValidationError("Current password is incorrect")

    # Update password
    current_user.hashed_password = get_password_hash(request.new_password)
    await db.commit()

    # TODO: Invalidate all existing sessions except current one

    return MessageResponse(message="Password changed successfully")


@router.delete("/me", response_model=MessageResponse)
async def delete_account(
    current_user: User = Depends(get_verified_user), db: AsyncSession = Depends(get_db)
):
    """Delete user account and all associated data"""
    # Soft delete - set is_active to False
    current_user.is_active = False
    await db.commit()

    # TODO: Schedule hard delete after 30 days
    # TODO: Cancel any active subscriptions

    return MessageResponse(message="Account deleted successfully")
