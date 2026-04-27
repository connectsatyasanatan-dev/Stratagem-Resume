"""Run this script to create all database tables directly."""

import asyncio
from app.database import engine, Base

# Import all models so Base knows about them
from app.models.user import User
from app.models.resume import BaseResume
from app.models.optimization import Optimization


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ All tables created successfully!")
    print("Tables: users, base_resumes, optimizations")


if __name__ == "__main__":
    asyncio.run(create_tables())
