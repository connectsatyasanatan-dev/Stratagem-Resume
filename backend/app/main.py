import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import redis.asyncio as aioredis

from app.config import settings
from app.core.middleware import LoggingMiddleware, RateLimitMiddleware

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        app.state.redis = aioredis.from_url(
            settings.REDIS_URL, encoding="utf-8", decode_responses=True
        )
        # Test connection
        await app.state.redis.ping()
        logging.info("✓ Redis connected successfully")
    except Exception as e:
        logging.error(f"✗ Redis connection failed: {e}")
        logging.warning("Application will run without Redis (rate limiting disabled)")
        app.state.redis = None

    yield

    # Shutdown
    if app.state.redis:
        await app.state.redis.aclose()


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

# Import and include routers
from app.routers import auth, users, resumes, optimizations

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/v1/users", tags=["Users"])
app.include_router(resumes.router, prefix="/api/v1/resumes", tags=["Resumes"])
app.include_router(
    optimizations.router, prefix="/api/v1/optimizations", tags=["Optimizations"]
)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": settings.APP_VERSION}
