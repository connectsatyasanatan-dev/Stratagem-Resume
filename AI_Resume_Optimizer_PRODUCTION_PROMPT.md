# AI-Powered ATS Resume Optimization System
## Production-Ready Master Build Prompt
### Tech Stack: React + Manual CSS | FastAPI Backend | Local Dev

---

> **How to use this prompt:** Copy the entire contents of each section into your AI coding assistant (Cursor, Claude, Windsurf, etc.) in order. Each section is a self-contained build phase. Complete Phase 0 first, then proceed sequentially.

---

## PHASE 0 — PROJECT SCAFFOLDING & ENVIRONMENT SETUP

You are building a **production-grade, industry-standard AI-powered ATS Resume Optimization SaaS platform** from scratch. This is a full-stack application.

### Exact Tech Stack (NON-NEGOTIABLE)
**Frontend:**
- React 18 (Vite)
- Manual CSS only — NO Tailwind, NO CSS-in-JS, NO component libraries
- React Router v6 for routing
- React Query (TanStack Query v5) for server state
- Zustand for client state
- React Hook Form + Zod for form validation
- Axios for HTTP
- react-pdf for PDF preview
- docx.js for DOCX generation
- date-fns for date utilities
- lucide-react for icons only

**Backend:**
- Python 3.11+
- FastAPI (async)
- SQLAlchemy 2.0 (async) + Alembic migrations
- PostgreSQL 15 (via asyncpg)
- Redis 7 (via aioredis) — caching + rate limiting + job queue
- Anthropic Claude API (claude-sonnet-4-20250514)
- PyPDF2 + pdfplumber for PDF parsing
- python-docx for DOCX parsing
- Pydantic v2 for all data validation
- python-jose + passlib for JWT auth
- python-multipart for file uploads
- Celery + Redis for async tasks
- Stripe SDK for payments
- python-dotenv for config

**Dev Infrastructure:**
- Docker + Docker Compose for local dev
- PostgreSQL + Redis containers
- Alembic for DB migrations
- pytest + httpx for backend tests
- Vitest + React Testing Library for frontend tests

### Project Structure to Create

```
ai-resume-optimizer/
├── docker-compose.yml
├── .env.example
├── .gitignore
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/
│   │   └── versions/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app entry
│   │   ├── config.py                  # Settings via pydantic-settings
│   │   ├── database.py                # Async SQLAlchemy setup
│   │   ├── dependencies.py            # FastAPI dependency injection
│   │   │
│   │   ├── models/                    # SQLAlchemy ORM models
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── resume.py
│   │   │   ├── job_description.py
│   │   │   ├── optimization.py
│   │   │   └── subscription.py
│   │   │
│   │   ├── schemas/                   # Pydantic v2 schemas
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── resume.py
│   │   │   ├── job_description.py
│   │   │   ├── optimization.py
│   │   │   └── subscription.py
│   │   │
│   │   ├── routers/                   # FastAPI route handlers
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── resumes.py
│   │   │   ├── job_descriptions.py
│   │   │   ├── optimizations.py
│   │   │   ├── subscriptions.py
│   │   │   └── exports.py
│   │   │
│   │   ├── services/                  # Business logic layer
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── resume_parser.py
│   │   │   ├── jd_analyzer.py
│   │   │   ├── ai_optimizer.py
│   │   │   ├── ats_validator.py
│   │   │   ├── export_service.py
│   │   │   ├── subscription_service.py
│   │   │   └── email_service.py
│   │   │
│   │   ├── core/                      # Shared utilities
│   │   │   ├── __init__.py
│   │   │   ├── security.py            # JWT, password hashing
│   │   │   ├── exceptions.py          # Custom HTTP exceptions
│   │   │   ├── middleware.py          # CORS, logging, rate limit middleware
│   │   │   ├── cache.py               # Redis cache helpers
│   │   │   └── constants.py
│   │   │
│   │   └── tasks/                     # Celery async tasks
│   │       ├── __init__.py
│   │       ├── celery_app.py
│   │       └── optimization_tasks.py
│   │
│   └── tests/
│       ├── conftest.py
│       ├── test_auth.py
│       ├── test_resumes.py
│       └── test_optimizations.py
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── .env.example
    │
    └── src/
        ├── main.jsx
        ├── App.jsx
        │
        ├── styles/                    # ALL CSS files
        │   ├── global.css             # CSS variables, reset, base
        │   ├── components/            # Per-component CSS modules
        │   └── pages/                 # Per-page CSS
        │
        ├── components/
        │   ├── ui/                    # Reusable primitives
        │   │   ├── Button/
        │   │   ├── Input/
        │   │   ├── Modal/
        │   │   ├── Toast/
        │   │   ├── Skeleton/
        │   │   ├── Badge/
        │   │   ├── ProgressBar/
        │   │   └── Dropdown/
        │   │
        │   ├── layout/
        │   │   ├── AppShell/
        │   │   ├── Sidebar/
        │   │   ├── TopNav/
        │   │   └── AuthLayout/
        │   │
        │   ├── resume/
        │   │   ├── ResumeUploader/
        │   │   ├── ResumeForm/
        │   │   ├── ResumePreview/
        │   │   ├── ResumeEditor/
        │   │   └── TemplateSelector/
        │   │
        │   ├── optimization/
        │   │   ├── JDInput/
        │   │   ├── MatchScoreCard/
        │   │   ├── KeywordAnalysis/
        │   │   ├── OptimizationProgress/
        │   │   └── GeneratedResumeView/
        │   │
        │   └── dashboard/
        │       ├── StatsCard/
        │       ├── RecentOptimizations/
        │       └── UsageBar/
        │
        ├── pages/
        │   ├── Landing/
        │   ├── Auth/
        │   │   ├── Login/
        │   │   ├── Register/
        │   │   └── ForgotPassword/
        │   ├── Dashboard/
        │   ├── BaseResume/
        │   ├── Optimize/
        │   ├── History/
        │   ├── Settings/
        │   └── Pricing/
        │
        ├── hooks/                     # Custom React hooks
        │   ├── useAuth.js
        │   ├── useResume.js
        │   ├── useOptimization.js
        │   └── useSubscription.js
        │
        ├── store/                     # Zustand stores
        │   ├── authStore.js
        │   ├── resumeStore.js
        │   └── uiStore.js
        │
        ├── api/                       # Axios API layer
        │   ├── client.js              # Axios instance + interceptors
        │   ├── auth.api.js
        │   ├── resumes.api.js
        │   ├── optimizations.api.js
        │   └── subscriptions.api.js
        │
        └── utils/
            ├── validators.js
            ├── formatters.js
            └── constants.js
```

### Step 1: Create docker-compose.yml

```yaml
version: '3.9'
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: resume_optimizer
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

### Step 2: Create .env.example

```env
# Backend
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/resume_optimizer
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-super-secret-jwt-key-change-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=30

ANTHROPIC_API_KEY=sk-ant-...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@email.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@resumeoptimizer.com

FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000

# Frontend
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## PHASE 1 — BACKEND: DATABASE MODELS & CORE SETUP

Build the complete FastAPI backend with all best practices.

### app/config.py

```python
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # App
    APP_NAME: str = "AI Resume Optimizer"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    
    # AI
    ANTHROPIC_API_KEY: str
    
    # Stripe
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""
    
    # Email
    EMAIL_HOST: str = "smtp.gmail.com"
    EMAIL_PORT: int = 587
    EMAIL_USER: str = ""
    EMAIL_PASSWORD: str = ""
    EMAIL_FROM: str = "noreply@resumeoptimizer.com"
    
    # CORS
    FRONTEND_URL: str = "http://localhost:5173"
    
    # Rate limiting
    RATE_LIMIT_PER_MINUTE: int = 100
    
    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings() -> Settings:
    return Settings()

settings = get_settings()
```

### app/database.py

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)

class Base(DeclarativeBase):
    pass

async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
```

### app/models/user.py

```python
import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Enum as SAEnum, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
import enum
from app.database import Base

class SubscriptionTier(str, enum.Enum):
    FREE = "free"
    PRO = "pro"
    PREMIUM = "premium"

class User(Base):
    __tablename__ = "users"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=False)  # requires email verification
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False)
    
    subscription_tier: Mapped[SubscriptionTier] = mapped_column(
        SAEnum(SubscriptionTier), default=SubscriptionTier.FREE
    )
    stripe_customer_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    stripe_subscription_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    subscription_ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    
    resumes_generated_this_month: Mapped[int] = mapped_column(default=0)
    monthly_reset_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    last_login: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    base_resumes: Mapped[list["BaseResume"]] = relationship("BaseResume", back_populates="user", cascade="all, delete-orphan")
    optimizations: Mapped[list["Optimization"]] = relationship("Optimization", back_populates="user", cascade="all, delete-orphan")
    
    @property
    def monthly_limit(self) -> int:
        limits = {SubscriptionTier.FREE: 5, SubscriptionTier.PRO: 50, SubscriptionTier.PREMIUM: 99999}
        return limits[self.subscription_tier]
    
    @property
    def can_generate(self) -> bool:
        return self.resumes_generated_this_month < self.monthly_limit
```

### app/models/resume.py

```python
import uuid
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, DateTime, JSON, func, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from app.database import Base

class BaseResume(Base):
    __tablename__ = "base_resumes"
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    title: Mapped[str] = mapped_column(String(255), nullable=False, default="My Resume")
    version_name: Mapped[str] = mapped_column(String(100), nullable=False, default="Default")  # e.g., "Technical", "Management"
    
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
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user: Mapped["User"] = relationship("User", back_populates="base_resumes")
    optimizations: Mapped[list["Optimization"]] = relationship("Optimization", back_populates="base_resume")
```

### app/models/optimization.py

```python
import uuid
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, DateTime, JSON, Float, Integer, Enum as SAEnum, func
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
    
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    base_resume_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("base_resumes.id", ondelete="SET NULL"), nullable=True)
    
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
    status: Mapped[OptimizationStatus] = mapped_column(SAEnum(OptimizationStatus), default=OptimizationStatus.PENDING)
    optimized_resume_data: Mapped[dict | None] = mapped_column(JSON, nullable=True)  # same structure as BaseResume
    ats_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    ats_issues: Mapped[list] = mapped_column(JSON, default=list)
    
    # Metadata
    celery_task_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    generation_time_seconds: Mapped[float | None] = mapped_column(Float, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    
    user: Mapped["User"] = relationship("User", back_populates="optimizations")
    base_resume: Mapped["BaseResume"] = relationship("BaseResume", back_populates="optimizations")
```

### app/core/security.py

```python
from datetime import datetime, timedelta, timezone
from typing import Any
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(subject: str, expires_delta: timedelta | None = None) -> str:
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {"sub": subject, "exp": expire, "type": "access"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(subject: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {"sub": subject, "exp": expire, "type": "refresh"}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        raise ValueError("Invalid or expired token")
```

### app/core/exceptions.py

```python
from fastapi import HTTPException, status

class AuthenticationError(HTTPException):
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail, headers={"WWW-Authenticate": "Bearer"})

class AuthorizationError(HTTPException):
    def __init__(self, detail: str = "Not enough permissions"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)

class NotFoundError(HTTPException):
    def __init__(self, resource: str = "Resource"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=f"{resource} not found")

class ConflictError(HTTPException):
    def __init__(self, detail: str = "Resource already exists"):
        super().__init__(status_code=status.HTTP_409_CONFLICT, detail=detail)

class ValidationError(HTTPException):
    def __init__(self, detail: str):
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)

class RateLimitError(HTTPException):
    def __init__(self, detail: str = "Rate limit exceeded"):
        super().__init__(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=detail)

class SubscriptionLimitError(HTTPException):
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail="Monthly generation limit reached. Please upgrade your plan."
        )

class AIServiceError(HTTPException):
    def __init__(self, detail: str = "AI service temporarily unavailable"):
        super().__init__(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=detail)
```

### app/core/middleware.py

```python
import time
import logging
from fastapi import Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from app.config import settings
import aioredis

logger = logging.getLogger(__name__)

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = time.time()
        response = await call_next(request)
        process_time = (time.time() - start_time) * 1000
        logger.info(
            f"{request.method} {request.url.path} "
            f"status={response.status_code} "
            f"duration={process_time:.2f}ms"
        )
        response.headers["X-Process-Time"] = str(process_time)
        return response

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        # Skip rate limiting for health checks
        if request.url.path in ["/health", "/api/v1/health"]:
            return await call_next(request)
        
        client_ip = request.client.host
        redis = request.app.state.redis
        
        key = f"rate_limit:{client_ip}"
        current = await redis.incr(key)
        if current == 1:
            await redis.expire(key, 60)
        
        if current > settings.RATE_LIMIT_PER_MINUTE:
            from fastapi.responses import JSONResponse
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Please slow down."}
            )
        
        response = await call_next(request)
        response.headers["X-RateLimit-Remaining"] = str(max(0, settings.RATE_LIMIT_PER_MINUTE - current))
        return response
```

### app/dependencies.py

```python
import uuid
from fastapi import Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.user import User
from app.core.security import decode_token
from app.core.exceptions import AuthenticationError, AuthorizationError

security = HTTPBearer()

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    try:
        payload = decode_token(credentials.credentials)
        if payload.get("type") != "access":
            raise AuthenticationError("Invalid token type")
        user_id = payload.get("sub")
        if not user_id:
            raise AuthenticationError()
    except ValueError:
        raise AuthenticationError()
    
    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()
    
    if not user or not user.is_active:
        raise AuthenticationError("User not found or inactive")
    
    return user

async def get_verified_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_verified:
        raise AuthorizationError("Email verification required")
    return current_user
```

### app/main.py

```python
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import aioredis

from app.config import settings
from app.core.middleware import LoggingMiddleware, RateLimitMiddleware
from app.routers import auth, users, resumes, job_descriptions, optimizations, subscriptions, exports

logging.basicConfig(level=logging.INFO)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    app.state.redis = await aioredis.from_url(
        settings.REDIS_URL,
        encoding="utf-8",
        decode_responses=True
    )
    yield
    # Shutdown
    await app.state.redis.close()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom middleware (order matters — outermost first)
app.add_middleware(LoggingMiddleware)
app.add_middleware(RateLimitMiddleware)

# Routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(resumes.router, prefix="/api/v1/resumes", tags=["Resumes"])
app.include_router(job_descriptions.router, prefix="/api/v1/job-descriptions", tags=["Job Descriptions"])
app.include_router(optimizations.router, prefix="/api/v1/optimizations", tags=["Optimizations"])
app.include_router(subscriptions.router, prefix="/api/v1/subscriptions", tags=["Subscriptions"])
app.include_router(exports.router, prefix="/api/v1/exports", tags=["Exports"])

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.APP_VERSION}
```

---

## PHASE 2 — BACKEND: ALL API ROUTES WITH FULL BUSINESS LOGIC

### app/routers/auth.py — Complete auth flow

Implement ALL of the following endpoints with full logic:

**POST /api/v1/auth/register**
- Validate email uniqueness (ConflictError if exists)
- Hash password with bcrypt
- Create user with `is_active=False`, `is_verified=False`
- Generate email verification token (JWT, 24h expiry)
- Send verification email (async, don't block response)
- Return: `{ message: "Registration successful. Check your email." }`

**POST /api/v1/auth/verify-email**
- Accept `{ token: string }`
- Decode token, find user, set `is_active=True`, `is_verified=True`
- Return access + refresh tokens (user is now logged in)

**POST /api/v1/auth/login**
- Accept `{ email, password }`
- Verify credentials, check `is_active`
- Update `last_login`
- Return `{ access_token, refresh_token, token_type: "bearer", user: UserResponse }`

**POST /api/v1/auth/refresh**
- Accept `{ refresh_token }`
- Validate refresh token type
- Return new access_token

**POST /api/v1/auth/forgot-password**
- Find user by email (always return 200 to prevent enumeration)
- Generate password reset token (JWT, 1h expiry)
- Send reset email

**POST /api/v1/auth/reset-password**
- Accept `{ token, new_password }`
- Validate token, update password
- Invalidate all existing sessions (store token version in Redis)

**POST /api/v1/auth/logout**
- Blacklist current access token in Redis (until expiry)

### app/routers/resumes.py — Base resume CRUD

**GET /api/v1/resumes** — List user's base resumes (paginated)
**POST /api/v1/resumes** — Create new base resume (manual entry)
**GET /api/v1/resumes/{id}** — Get single resume
**PUT /api/v1/resumes/{id}** — Full update
**PATCH /api/v1/resumes/{id}** — Partial update (single section)
**DELETE /api/v1/resumes/{id}** — Soft delete (set is_active=False)
**POST /api/v1/resumes/upload** — Upload PDF/DOCX, parse and return structured data

For the upload endpoint:
- Accept multipart/form-data, max 5MB
- Validate file type (PDF or DOCX only)
- Use pdfplumber for PDF, python-docx for DOCX
- Return parsed JSON matching BaseResume schema
- Do NOT auto-save — return data for user to review first

### app/routers/optimizations.py — The core feature

**POST /api/v1/optimizations** — Start optimization
```
Request body: { base_resume_id, job_description, job_title, company_name? }
```
Business logic:
1. Check `user.can_generate` — raise SubscriptionLimitError if false
2. Check Redis cache: hash(base_resume_id + jd_text) → return cached if found (don't count against limit)
3. Create Optimization record with status=PENDING
4. Dispatch Celery task
5. Increment `user.resumes_generated_this_month`
6. Return `{ optimization_id, status: "pending", estimated_time: 15 }`

**GET /api/v1/optimizations/{id}** — Poll for status + result
**GET /api/v1/optimizations** — List user's optimization history (paginated)
**DELETE /api/v1/optimizations/{id}** — Delete

**GET /api/v1/optimizations/{id}/ats-score** — Get ATS compliance report

### app/services/ai_optimizer.py — The AI engine

This is the most critical service. Implement with these exact AI prompts:

```python
import anthropic
from app.config import settings

client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

SYSTEM_PROMPT = """You are an expert ATS (Applicant Tracking System) resume optimization specialist with deep knowledge of:
- How ATS systems parse and score resumes (Workday, Greenhouse, Lever, iCIMS, Taleo, BambooHR)
- Keyword density optimization (target 2-3% for critical terms)
- Achievement quantification techniques
- Industry-specific terminology and action verbs
- Resume formatting standards for maximum ATS compatibility

ABSOLUTE RULES - NEVER VIOLATE:
1. NEVER fabricate experience, skills, or achievements the user doesn't have
2. NEVER add technologies or tools not present in the user's background
3. ONLY rephrase, reorder, and optimize existing content
4. NEVER change dates, company names, job titles, or factual information
5. ONLY use keywords from the JD that genuinely align with user's actual experience
6. Maintain a natural, human writing style — avoid keyword stuffing

OUTPUT: Always respond with valid JSON only. No markdown, no explanations outside JSON."""

JD_ANALYSIS_PROMPT = """Analyze this job description and extract structured requirements.

Job Description:
{job_description}

Return JSON with this exact structure:
{{
  "required_skills": ["skill1", "skill2"],
  "preferred_skills": ["skill1", "skill2"],
  "keywords": [
    {{"word": "Python", "frequency": 5, "importance": "critical", "context": "primary language"}}
  ],
  "years_experience_required": 3,
  "education_requirements": ["Bachelor's in CS or related"],
  "certifications": ["AWS Certified"],
  "soft_skills": ["communication", "leadership"],
  "role_type": "technical|managerial|hybrid",
  "industry": "fintech|healthcare|saas|etc",
  "seniority_level": "junior|mid|senior|lead|executive",
  "company_culture_hints": ["fast-paced", "data-driven"]
}}"""

MATCH_ANALYSIS_PROMPT = """Analyze how well this candidate's background matches the job requirements.

Candidate Skills & Experience Summary:
{candidate_summary}

Job Requirements:
{jd_analysis}

Return JSON:
{{
  "match_score": 72,
  "matching_keywords": ["Python", "FastAPI", "PostgreSQL"],
  "missing_required_skills": ["Kubernetes", "Terraform"],
  "missing_preferred_skills": ["Go", "gRPC"],
  "transferable_skills": [{{"user_skill": "Docker", "maps_to": "containerization", "relevance": "high"}}],
  "recommendation": "Strong technical match. Emphasize cloud infrastructure experience.",
  "ats_keyword_gaps": ["microservices", "CI/CD"]
}}"""

OPTIMIZATION_PROMPT = """Optimize this resume for the target job. Transform it into the highest-scoring ATS resume possible while maintaining 100% truthfulness.

=== CANDIDATE'S BASE RESUME ===
{base_resume_json}

=== TARGET JOB ===
Title: {job_title}
Company: {company_name}
JD Analysis: {jd_analysis_json}
Match Analysis: {match_analysis_json}

=== OPTIMIZATION INSTRUCTIONS ===

1. PROFESSIONAL SUMMARY: Write a 3-4 sentence summary that:
   - Opens with years of experience and top relevant skills
   - Mentions 2-3 keywords from the JD naturally
   - Highlights the most relevant achievement
   - Ends with value proposition for this specific role

2. WORK EXPERIENCE - For each relevant role:
   - Rewrite bullets using STAR format (Situation→Task→Action→Result)
   - Replace weak verbs with strong action verbs (Led, Architected, Optimized, Delivered, Reduced, Increased)
   - Add quantification where missing (suggest realistic metrics based on role type)
   - Integrate JD keywords naturally (max 1-2 per bullet)
   - Keep bullets to 1-2 lines (15-20 words ideal)
   - Remove bullets irrelevant to this role

3. SKILLS SECTION:
   - Put job-required skills first
   - Group by category: Programming Languages, Frameworks, Cloud/DevOps, Databases, Tools
   - Remove skills with zero JD relevance if space is tight

4. SECTION ORDERING:
   - For technical roles (seniority_level: junior/mid): Contact → Summary → Skills → Experience → Projects → Education
   - For senior/lead roles: Contact → Summary → Experience → Skills → Education
   - Move certifications up if role requires them

5. CONTENT SELECTION:
   - Include all roles from last 3 years
   - For older roles, keep only if highly relevant
   - Cap at 2 pages for 5-15 years experience
   - Include projects if junior role or career switch

Return the optimized resume as JSON with the exact same structure as the input base_resume_json, plus these additional fields:
- "optimization_notes": ["note1", "note2"] — what was changed and why
- "ats_keywords_added": ["keyword1", "keyword2"] — JD keywords successfully integrated
- "ats_score_estimate": 87 — estimated ATS score 0-100"""
```

### app/services/ats_validator.py

Implement ATS compliance checking:

```python
def validate_ats_compliance(resume_data: dict) -> dict:
    """
    Check resume data against ATS compliance rules.
    Returns { score: 0-100, issues: [{ severity, rule, description, fix }], passed: [] }
    """
    issues = []
    passed = []
    
    # Rule checks to implement:
    # 1. No graphics or images (check for image fields)
    # 2. Standard section headers (Work Experience, Education, Skills, Summary)
    # 3. Date format consistency (MM/YYYY or Month YYYY)
    # 4. No tables within content
    # 5. Contact info completeness (email, phone, location)
    # 6. Professional summary present
    # 7. No special characters in headers
    # 8. Keyword density for critical terms (2-3%)
    # 9. Resume length appropriate for experience
    # 10. Action verbs on bullet points
    # 11. Quantified achievements present
    # 12. No personal pronouns (I, me, my)
```

---

## PHASE 3 — FRONTEND: DESIGN SYSTEM & CSS FOUNDATION

Build a **world-class modern UI** using manual CSS. The design must feel like a premium SaaS product (think Linear, Vercel, Notion quality).

### src/styles/global.css — Complete design system

```css
/* ============================================
   AI RESUME OPTIMIZER — DESIGN SYSTEM
   Premium SaaS Design Language
   ============================================ */

/* === FONT IMPORT === */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap');

/* === CSS VARIABLES — DESIGN TOKENS === */
:root {
  /* Brand Colors */
  --color-brand-50: #eff6ff;
  --color-brand-100: #dbeafe;
  --color-brand-200: #bfdbfe;
  --color-brand-300: #93c5fd;
  --color-brand-400: #60a5fa;
  --color-brand-500: #3b82f6;
  --color-brand-600: #2563eb;
  --color-brand-700: #1d4ed8;
  --color-brand-800: #1e40af;
  --color-brand-900: #1e3a8a;

  /* Neutral Scale */
  --color-neutral-0: #ffffff;
  --color-neutral-50: #f8fafc;
  --color-neutral-100: #f1f5f9;
  --color-neutral-200: #e2e8f0;
  --color-neutral-300: #cbd5e1;
  --color-neutral-400: #94a3b8;
  --color-neutral-500: #64748b;
  --color-neutral-600: #475569;
  --color-neutral-700: #334155;
  --color-neutral-800: #1e293b;
  --color-neutral-900: #0f172a;
  --color-neutral-950: #020617;

  /* Semantic Colors */
  --color-success-50: #f0fdf4;
  --color-success-500: #22c55e;
  --color-success-600: #16a34a;
  --color-success-900: #14532d;
  
  --color-warning-50: #fffbeb;
  --color-warning-500: #f59e0b;
  --color-warning-600: #d97706;
  
  --color-danger-50: #fef2f2;
  --color-danger-500: #ef4444;
  --color-danger-600: #dc2626;
  
  --color-info-50: #eff6ff;
  --color-info-500: #3b82f6;

  /* Surface Colors (Light Mode) */
  --surface-background: #f8fafc;
  --surface-base: #ffffff;
  --surface-elevated: #ffffff;
  --surface-overlay: rgba(0, 0, 0, 0.5);
  --surface-sidebar: #0f172a;
  --surface-sidebar-elevated: #1e293b;

  /* Text Colors */
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-tertiary: #94a3b8;
  --text-disabled: #cbd5e1;
  --text-inverse: #ffffff;
  --text-brand: #2563eb;
  --text-on-sidebar: #e2e8f0;
  --text-on-sidebar-muted: #64748b;

  /* Border */
  --border-subtle: #f1f5f9;
  --border-default: #e2e8f0;
  --border-strong: #cbd5e1;
  --border-focus: #3b82f6;
  --border-danger: #ef4444;

  /* Shadows */
  --shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  --shadow-brand: 0 0 0 3px rgba(59, 130, 246, 0.15);
  --shadow-modal: 0 25px 50px -12px rgba(0, 0, 0, 0.25);

  /* Spacing Scale (4px base) */
  --space-0: 0;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;

  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  --text-xs: 11px;
  --text-sm: 13px;
  --text-base: 14px;
  --text-md: 15px;
  --text-lg: 16px;
  --text-xl: 18px;
  --text-2xl: 20px;
  --text-3xl: 24px;
  --text-4xl: 30px;
  --text-5xl: 36px;

  --leading-tight: 1.25;
  --leading-snug: 1.375;
  --leading-normal: 1.5;
  --leading-relaxed: 1.625;

  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
  --font-extrabold: 800;

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 9999px;

  /* Transitions */
  --transition-fast: 100ms ease;
  --transition-base: 150ms ease;
  --transition-slow: 250ms ease;
  --transition-bounce: 200ms cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Z-Index */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-modal: 300;
  --z-toast: 400;
  --z-tooltip: 500;

  /* Layout */
  --sidebar-width: 240px;
  --topnav-height: 56px;
  --content-max-width: 1200px;
}

/* === DARK MODE === */
@media (prefers-color-scheme: dark) {
  :root {
    --surface-background: #0f172a;
    --surface-base: #1e293b;
    --surface-elevated: #334155;
    --text-primary: #f1f5f9;
    --text-secondary: #94a3b8;
    --text-tertiary: #475569;
    --border-subtle: #1e293b;
    --border-default: #334155;
    --border-strong: #475569;
  }
}

/* === CSS RESET === */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 16px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
body {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  color: var(--text-primary);
  background: var(--surface-background);
  line-height: var(--leading-normal);
}
img, svg { display: block; max-width: 100%; }
button { cursor: pointer; border: none; background: none; font: inherit; }
a { color: inherit; text-decoration: none; }
input, textarea, select { font: inherit; }
ul, ol { list-style: none; }

/* === UTILITY CLASSES === */
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border-width: 0; }
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.text-gradient {
  background: linear-gradient(135deg, var(--color-brand-600), var(--color-brand-400));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

### Key Component CSS Patterns to implement for each component:

**Button component** — support variants: `primary`, `secondary`, `ghost`, `danger`, `success`; sizes: `sm`, `md`, `lg`; states: loading (spinner), disabled. Hover/active/focus-visible states. No outline on click, only on keyboard focus.

**Input component** — label above, optional description below, error state with red border + error message. Password toggle. Icon prefix support.

**Card component** — `--shadow-sm` by default, hover lifts to `--shadow-md`. Smooth transition.

**Badge component** — variants: `default`, `success`, `warning`, `danger`, `info`. Pill shape.

**ProgressBar** — animated fill with gradient, percentage label.

**MatchScoreCircle** — SVG circle with animated stroke-dashoffset. Color changes: red <40%, yellow 40-70%, green >70%.

**Modal** — backdrop blur, slide-up animation on open, scale-down on close.

**Toast** — slide in from top-right, auto-dismiss with progress bar.

---

## PHASE 4 — FRONTEND: ALL PAGES & CORE FLOWS

### Page: Landing (`/`)

Hero section with:
- Bold headline: "Land More Interviews. AI-Optimized Resumes in 30 Seconds."
- Sub-headline explaining ATS problem
- CTA buttons: "Start Free — No Credit Card" + "See How It Works"
- Animated match score demo (CSS animation showing score going from 34% to 89%)
- Social proof: "10,000+ job seekers · 95%+ ATS accuracy · 2 min avg generation"

Features section with 3 columns:
- AI Optimization (robot icon)
- ATS Compliance (checkmark icon)
- Match Analysis (chart icon)

Pricing section (3 cards — Free, Pro highlighted, Premium)

### Page: Dashboard (`/dashboard`)

Layout: Sidebar + main content

**Sidebar items:**
- Logo + brand name
- Dashboard (home icon)
- My Resume (document icon)
- Optimize (magic wand icon)
- History (clock icon)
- Settings (gear icon)
- Bottom: user avatar + name + subscription badge + upgrade CTA

**Main content:**
- Welcome header: "Good morning, {name} 👋"
- Stats row: Total Optimizations | This Month | Avg Match Score | Best Score
- Usage bar: "3 of 5 free resumes used this month" with upgrade prompt if near limit
- Recent optimizations table: Company | Role | Match Score | Date | Actions
- Quick action: "Start New Optimization" prominent button

### Page: Base Resume (`/resume`)

Multi-section form with sidebar navigation:
- Contact Information
- Professional Summary (rich text textarea with character count)
- Work Experience (dynamic add/remove/reorder — drag handle)
- Education
- Skills (tag input per category)
- Projects
- Certifications
- Languages

Each section: collapsible, shows preview of content when collapsed.

Import options at top: "Upload PDF/DOCX" OR "Fill manually"

After upload: show parsed data with "Review & Confirm" flow. Let user edit before saving.

Auto-save indicator: "Saved 2 seconds ago" with spinner while saving.

### Page: Optimize (`/optimize`) — THE CORE PAGE

**Step 1 — Job Description Input:**
- Paste JD text area (large, syntax-highlighted placeholder)
- Company name + job title fields
- Analyze button → loading state → instant analysis results

**Analysis Results Panel:**
- Match score circle (animated)
- Keywords found/missing split view
- Required vs Preferred skills checklist
- JD summary: role type, seniority, industry

**Step 2 — Generate:**
- Shows selected base resume
- "Generate Optimized Resume" CTA
- Real-time progress: "Analyzing JD... → Matching keywords... → Rewriting bullets... → ATS validation..."
- Stream progress via polling (every 2 seconds)

**Step 3 — Review & Export:**
- Side-by-side: Original vs Optimized (diff highlighting for changed bullets)
- ATS score badge
- Keyword integration summary
- Inline editing of generated content
- Export buttons: PDF | DOCX | Plain Text
- Template selector (5 ATS-compliant templates as visual thumbnails)

### Page: History (`/history`)

Searchable, filterable table:
- Search by company/role
- Filter: date range, match score range, status
- Columns: Company, Role, Match Score, ATS Score, Generated Date, Actions (View, Re-optimize, Delete)
- Bulk delete

### Page: Settings (`/settings`)

Tabs: Account | Security | Notifications | Subscription | Danger Zone

**Account tab:** Update name, email (requires re-verification), avatar upload
**Security tab:** Change password, active sessions list with revoke, 2FA setup (Phase 2)
**Subscription tab:** Current plan, usage stats, upgrade/downgrade, billing history, cancel
**Danger Zone:** Export my data (JSON), Delete account (requires typing "DELETE")

---

## PHASE 5 — AI OPTIMIZATION FLOW: CELERY + STREAMING

### app/tasks/optimization_tasks.py

```python
from celery import Task
from app.tasks.celery_app import celery
from app.services.ai_optimizer import AIOptimizer
from app.services.ats_validator import ATSValidator
from app.database import AsyncSessionLocal
from app.models.optimization import Optimization, OptimizationStatus
import time
import asyncio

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
    7. Send email notification if > 30 seconds
    """
    asyncio.run(_run_optimization_async(self, optimization_id))

async def _run_optimization_async(task, optimization_id: str):
    start_time = time.time()
    async with AsyncSessionLocal() as db:
        try:
            # Update status to PROCESSING
            opt = await db.get(Optimization, optimization_id)
            opt.status = OptimizationStatus.PROCESSING
            await db.commit()
            
            # Initialize services
            optimizer = AIOptimizer()
            validator = ATSValidator()
            
            # Step 1: Analyze JD
            jd_analysis = await optimizer.analyze_jd(opt.job_description_raw)
            opt.jd_analysis = jd_analysis
            await db.commit()
            
            # Step 2: Match analysis
            base_resume = await db.get(BaseResume, opt.base_resume_id)
            match_result = await optimizer.analyze_match(base_resume, jd_analysis)
            opt.match_score = match_result["match_score"]
            opt.missing_skills = match_result["missing_required_skills"]
            opt.matching_keywords = match_result["matching_keywords"]
            await db.commit()
            
            # Step 3: Optimize
            optimized_data = await optimizer.optimize_resume(
                base_resume=base_resume,
                job_title=opt.job_title,
                company_name=opt.company_name,
                jd_analysis=jd_analysis,
                match_analysis=match_result
            )
            opt.optimized_resume_data = optimized_data
            
            # Step 4: ATS validation
            ats_result = validator.validate_ats_compliance(optimized_data)
            opt.ats_score = ats_result["score"]
            opt.ats_issues = ats_result["issues"]
            
            # Complete
            opt.status = OptimizationStatus.COMPLETED
            opt.generation_time_seconds = time.time() - start_time
            opt.completed_at = datetime.now(timezone.utc)
            await db.commit()
            
        except Exception as e:
            opt.status = OptimizationStatus.FAILED
            opt.error_message = str(e)
            await db.commit()
            raise task.retry(exc=e)
```

### Polling endpoint for frontend:

**GET /api/v1/optimizations/{id}/status**
Returns: `{ status, progress_percent, progress_message, result? }`

Progress messages by status:
- PENDING: "Queued for processing..." (0%)
- PROCESSING + no jd_analysis: "Analyzing job description..." (20%)
- PROCESSING + jd_analysis, no match: "Matching your skills..." (50%)
- PROCESSING + match, no optimized: "Rewriting your resume..." (75%)
- PROCESSING + optimized, no ats: "Running ATS validation..." (90%)
- COMPLETED: "Complete!" (100%)

---

## PHASE 6 — EXPORT SERVICE

### app/services/export_service.py

Implement three export formats:

**PDF Export** using Puppeteer (via subprocess) OR WeasyPrint:
- Generate HTML from optimized resume data using Jinja2 template
- Convert to PDF/A
- Embed fonts (Arial, Calibri)
- No images, no tables, no headers/footers
- Filename: `{first_name}_{last_name}_{company}_{title}.pdf`

**DOCX Export** using python-docx:
- Clean single-column layout
- Standard ATS fonts (Arial 11pt for body, 14pt for name, 11pt bold for headers)
- Proper bullet lists (not symbols)
- No tables, no text boxes
- Consistent date formatting

**Plain Text Export:**
- Simple text with === SECTION === headers
- Useful for copy-paste into online forms

**Template System:**
5 ATS-compliant templates, differentiated only by:
- Font choice (Arial/Calibri/Georgia)
- Accent color for name/headers (single color — no fancy graphics)
- Spacing/margin variations
- Section divider style (line vs space)

Templates: Classic, Modern, Minimal, Executive, Tech

---

## PHASE 7 — SUBSCRIPTION & BILLING

### Stripe integration:

**POST /api/v1/subscriptions/create-checkout** — Create Stripe Checkout Session
**POST /api/v1/subscriptions/webhook** — Handle Stripe webhooks (MUST verify signature)
**GET /api/v1/subscriptions/portal** — Create billing portal session
**POST /api/v1/subscriptions/cancel** — Cancel subscription

Webhook events to handle:
- `checkout.session.completed` → activate subscription, update user tier
- `customer.subscription.updated` → update tier
- `customer.subscription.deleted` → downgrade to free
- `invoice.payment_failed` → notify user, grace period 3 days

Monthly limit reset via Celery beat task:
```python
# Reset monthly counts on 1st of each month at midnight UTC
@celery.task
async def reset_monthly_limits():
    # UPDATE users SET resumes_generated_this_month = 0
    # WHERE DATE_TRUNC('month', monthly_reset_date) < DATE_TRUNC('month', NOW())
```

---

## PHASE 8 — FULL API SCHEMA REFERENCE

### All Pydantic schemas to implement:

**AuthSchemas:**
```python
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)
    
    @field_validator('password')
    def validate_password(cls, v):
        # Must have: uppercase, lowercase, digit, special char
        ...

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse

class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: str
    subscription_tier: SubscriptionTier
    resumes_generated_this_month: int
    monthly_limit: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
```

**ResumeSchemas:** Full create/update/response schemas for all resume sections.

**OptimizationSchemas:**
```python
class CreateOptimizationRequest(BaseModel):
    base_resume_id: UUID
    job_description: str = Field(min_length=50, max_length=20000)
    job_title: str = Field(min_length=2, max_length=255)
    company_name: str | None = Field(None, max_length=255)

class OptimizationResponse(BaseModel):
    id: UUID
    status: OptimizationStatus
    job_title: str
    company_name: str | None
    match_score: float | None
    ats_score: float | None
    missing_skills: list[str]
    matching_keywords: list[str]
    jd_analysis: dict | None
    optimized_resume_data: dict | None
    ats_issues: list[dict]
    generation_time_seconds: float | None
    created_at: datetime
    completed_at: datetime | None
    model_config = ConfigDict(from_attributes=True)
```

---

## PHASE 9 — TESTING

### Backend tests (pytest):

```python
# tests/conftest.py
import pytest
import asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from app.main import app
from app.database import Base, get_db

TEST_DATABASE_URL = "postgresql+asyncpg://postgres:postgres@localhost:5432/resume_optimizer_test"

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="session")
async def test_engine():
    engine = create_async_engine(TEST_DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest.fixture
async def client(test_engine):
    TestSession = async_sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)
    async def override_get_db():
        async with TestSession() as session:
            yield session
    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as c:
        yield c
    app.dependency_overrides.clear()

# Test: Full registration → verification → login → create resume → optimize
```

### Frontend tests (Vitest):

Test every custom hook and critical components:
- `useAuth` — login/logout/register flows
- `useOptimization` — polling behavior, status transitions
- `MatchScoreCard` — renders correct color for each score range
- `ResumeForm` — validation, field interactions

---

## PHASE 10 — FINAL CHECKLIST & PRODUCTION READINESS

Verify ALL of the following before considering the local dev build complete:

### Backend
- [ ] All 7 routers implemented and tested
- [ ] JWT access + refresh token flow working
- [ ] Email verification flow working (use MailHog locally)
- [ ] Redis caching for JD hash deduplication
- [ ] Celery worker processing optimization tasks
- [ ] Rate limiting middleware active
- [ ] All Pydantic schemas with proper validation
- [ ] Alembic migrations for all models
- [ ] Error handling: all custom exceptions returning correct HTTP codes
- [ ] CORS configured for localhost:5173
- [ ] File upload: size validation, type validation, virus scan hook
- [ ] Stripe webhook signature verification
- [ ] Monthly limit reset task scheduled
- [ ] 90-day data cleanup task scheduled
- [ ] API docs at /api/docs complete with examples
- [ ] Health check endpoint
- [ ] Logging to structured JSON
- [ ] No secrets in code (all from .env)

### Frontend
- [ ] All 8 pages implemented and routed
- [ ] Auth guard: protected routes redirect to login
- [ ] React Query cache invalidation on mutations
- [ ] Zustand auth store: persist to localStorage (token only, not user data)
- [ ] Axios interceptor: attach Bearer token, handle 401 refresh, handle 429
- [ ] Form validation on all forms (React Hook Form + Zod)
- [ ] Loading states on all async operations
- [ ] Error boundaries on all pages
- [ ] Toast notifications for all actions
- [ ] Mobile responsive (works on 375px+ screens)
- [ ] Keyboard navigation works for all interactive elements
- [ ] Focus visible styles on all focusable elements
- [ ] No console errors or warnings
- [ ] Optimization polling (2s interval) starts on PENDING/PROCESSING, stops on COMPLETED/FAILED
- [ ] PDF preview renders correctly
- [ ] Export buttons download correct file with correct filename
- [ ] Usage bar shows correct remaining count
- [ ] Subscription upgrade modal with Stripe checkout redirect

### Dev Experience
- [ ] `docker-compose up` starts postgres + redis
- [ ] `alembic upgrade head` creates all tables
- [ ] `uvicorn app.main:app --reload` starts backend on :8000
- [ ] `npm run dev` starts frontend on :5173
- [ ] `celery -A app.tasks.celery_app worker --loglevel=info` starts worker
- [ ] README.md with complete local setup instructions

---

## QUICK START COMMANDS

```bash
# 1. Clone and setup
cp .env.example .env
# Fill in ANTHROPIC_API_KEY and other values

# 2. Start infrastructure
docker-compose up -d

# 3. Backend setup
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# 4. Celery worker (new terminal)
cd backend && source venv/bin/activate
celery -A app.tasks.celery_app worker --loglevel=info

# 5. Frontend setup (new terminal)
cd frontend
npm install
npm run dev

# App running at:
# Frontend: http://localhost:5173
# API docs: http://localhost:8000/api/docs
# API health: http://localhost:8000/health
```

---

*This prompt covers 100% of the SRS v1.0 functional requirements (FR-1.1 through FR-6.5), all non-functional requirements, and all business logic rules. Build each phase sequentially for best results.*
