import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    RefreshTokenRequest,
    VerifyEmailRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    MessageResponse,
)
from app.schemas.user import UserResponse
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.core.exceptions import ConflictError, AuthenticationError, ValidationError

router = APIRouter()


@router.post("/register", response_model=MessageResponse)
async def register(request: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register a new user account"""
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == request.email))
    if result.scalar_one_or_none():
        raise ConflictError("Email already registered")

    # Create new user
    user = User(
        email=request.email,
        hashed_password=get_password_hash(request.password),
        full_name=request.full_name,
        is_active=False,  # Requires email verification
        is_verified=False,
    )

    db.add(user)
    await db.commit()

    # TODO: Send verification email with token
    # For now, auto-verify for development
    user.is_active = True
    user.is_verified = True
    await db.commit()

    return MessageResponse(message="Registration successful. You can now log in.")


@router.post("/verify-email", response_model=TokenResponse)
async def verify_email(request: VerifyEmailRequest, db: AsyncSession = Depends(get_db)):
    """Verify email address and activate account"""
    try:
        payload = decode_token(request.token)
        user_id = payload.get("sub")
        if not user_id or payload.get("type") != "verification":
            raise AuthenticationError("Invalid verification token")
    except ValueError:
        raise AuthenticationError("Invalid or expired verification token")

    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()

    if not user:
        raise AuthenticationError("User not found")

    if user.is_verified:
        raise ValidationError("Email already verified")

    # Activate user
    user.is_active = True
    user.is_verified = True
    await db.commit()

    # Generate tokens for immediate login
    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return tokens"""
    result = await db.execute(select(User).where(User.email == request.email))
    user = result.scalar_one_or_none()

    if not user or not verify_password(request.password, user.hashed_password):
        raise AuthenticationError("Invalid email or password")

    if not user.is_active:
        raise AuthenticationError("Account not activated. Please check your email.")

    # Update last login
    user.last_login = datetime.now(timezone.utc)
    await db.commit()

    # Generate tokens
    access_token = create_access_token(str(user.id))
    refresh_token = create_refresh_token(str(user.id))

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user),
    )


@router.post("/refresh", response_model=dict)
async def refresh_token(
    request: RefreshTokenRequest, db: AsyncSession = Depends(get_db)
):
    """Refresh access token using refresh token"""
    try:
        payload = decode_token(request.refresh_token)
        if payload.get("type") != "refresh":
            raise AuthenticationError("Invalid token type")
        user_id = payload.get("sub")
        if not user_id:
            raise AuthenticationError()
    except ValueError:
        raise AuthenticationError("Invalid or expired refresh token")

    # Verify user still exists and is active
    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise AuthenticationError("User not found or inactive")

    # Generate new access token
    access_token = create_access_token(str(user.id))

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(
    request: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)
):
    """Send password reset email"""
    # Always return success to prevent email enumeration
    # TODO: Send reset email if user exists
    return MessageResponse(
        message="If an account with that email exists, a password reset link has been sent."
    )


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(
    request: ResetPasswordRequest, db: AsyncSession = Depends(get_db)
):
    """Reset password using reset token"""
    try:
        payload = decode_token(request.token)
        user_id = payload.get("sub")
        if not user_id or payload.get("type") != "reset":
            raise AuthenticationError("Invalid reset token")
    except ValueError:
        raise AuthenticationError("Invalid or expired reset token")

    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()

    if not user:
        raise AuthenticationError("User not found")

    # Update password
    user.hashed_password = get_password_hash(request.new_password)
    await db.commit()

    # TODO: Invalidate all existing sessions in Redis

    return MessageResponse(
        message="Password reset successful. Please log in with your new password."
    )


@router.post("/logout", response_model=MessageResponse)
async def logout():
    """Logout user (client should discard tokens)"""
    # TODO: Blacklist current access token in Redis
    return MessageResponse(message="Logged out successfully")
