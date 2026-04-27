import time
import logging
from fastapi import Request, Response
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from app.config import settings

logger = logging.getLogger(__name__)


class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        if request.method == "OPTIONS":
            return await call_next(request)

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
        # Skip for preflight requests and health checks
        if request.method == "OPTIONS" or request.url.path in ["/health", "/api/v1/health"]:
            return await call_next(request)

        # Skip if Redis is not available
        redis = getattr(request.app.state, "redis", None)
        if not redis:
            return await call_next(request)

        try:
            client_ip = request.client.host
            key = f"rate_limit:{client_ip}"
            current = await redis.incr(key)
            if current == 1:
                await redis.expire(key, 60)

            if current > settings.RATE_LIMIT_PER_MINUTE:
                from fastapi.responses import JSONResponse

                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Please slow down."},
                )
            
            # Add remaining limit to headers (will be applied to response later)
            request.state.rate_limit_remaining = max(0, settings.RATE_LIMIT_PER_MINUTE - current)
            
        except Exception as e:
            # If Redis fails, log error but don't block request
            logger.warning(f"Rate limiting failed: {e}. Proceeding without rate limit.")

        response = await call_next(request)
        
        # Add rate limit headers to response if available
        if hasattr(request.state, "rate_limit_remaining"):
            response.headers["X-RateLimit-Remaining"] = str(request.state.rate_limit_remaining)
            
        return response
