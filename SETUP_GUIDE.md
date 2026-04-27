# AI Resume Optimizer - Setup Guide

Simple production-ready setup for local development.

---

## Prerequisites

Install these on your machine:

- **Python 3.11+** → https://python.org/downloads
- **Node.js 18+** → https://nodejs.org
- **PostgreSQL 15+** → https://postgresql.org/download
- **Redis 7+** → https://www.memurai.com/get-memurai (Windows)

Verify installation:
```cmd
python --version
node --version
psql --version
```

---

## 1. PostgreSQL Setup

### Installation

**Download & Install:**
- Go to: https://www.postgresql.org/download/windows/
- Download PostgreSQL 15 or higher
- Run installer

**During Installation:**
- Set password for `postgres` user (remember this!)
- Port: `5432` (default)
- Locale: Default
- Skip Stack Builder

### Start PostgreSQL Service

PostgreSQL runs as a Windows service. To start/stop:

```cmd
# Start service
net start postgresql-x64-15

# Stop service
net stop postgresql-x64-15

# Check status
sc query postgresql-x64-15
```

Or use Windows Services:
1. Press `Win + R`
2. Type `services.msc`
3. Find `postgresql-x64-15`
4. Right-click → Start/Stop

### Create Database

Open **SQL Shell (psql)** from Start Menu:

```sql
-- Enter password when prompted
psql -U postgres

-- Create database
CREATE DATABASE resume_optimizer;

-- Verify database created
\l

-- Exit
\q
```

**Alternative: Using pgAdmin**
1. Open pgAdmin from Start Menu
2. Connect to PostgreSQL server (enter password)
3. Right-click on "Databases" → Create → Database
4. Name: `resume_optimizer`
5. Click Save

### Verify Connection

```cmd
psql -U postgres -d resume_optimizer -c "SELECT version();"
```

---

## 2. Redis Setup

### Option A: Memurai (Recommended for Windows)

**Download & Install:**
- Go to: https://www.memurai.com/get-memurai
- Download Memurai (free Redis-compatible server)
- Run installer
- It automatically installs as a Windows service

**Start/Stop Service:**

```cmd
# Start service
net start memurai

# Stop service
net stop memurai

# Check status
sc query memurai
```

**Verify:**
```cmd
memurai-cli ping
```
Should return: `PONG`

**Test Connection:**
```cmd
memurai-cli
> SET test "hello"
> GET test
> EXIT
```

### Option B: Redis via WSL2

If you have WSL2 installed:

```bash
# Update packages
sudo apt update

# Install Redis
sudo apt install redis-server

# Start Redis
sudo service redis-server start

# Verify
redis-cli ping
```

**Auto-start on WSL boot:**
```bash
# Edit sudoers
sudo visudo

# Add this line at the end:
%sudo ALL=NOPASSWD: /usr/sbin/service redis-server start

# Add to ~/.bashrc
echo "sudo service redis-server start" >> ~/.bashrc
```

### Option C: Redis via Docker

If you have Docker Desktop:

```cmd
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

**Start/Stop:**
```cmd
# Start
docker start redis

# Stop
docker stop redis

# Check logs
docker logs redis
```

### Verify Redis is Running

```cmd
# Using memurai-cli (if using Memurai)
memurai-cli ping

# Using redis-cli (if using WSL/Docker)
redis-cli ping

# Should return: PONG
```

**Test with Python:**
```cmd
python -c "import redis; r = redis.from_url('redis://localhost:6379/0'); print(r.ping())"
```
Should return: `True`

### Daily Redis Workflow (Memurai)

**Start Redis Service:**
```powershell
# PowerShell as Administrator
Start-Service Memurai

# Check status
Get-Service Memurai
```

**Open Redis CLI:**
```cmd
cd "C:\Program Files\Memurai"
.\memurai-cli.exe
```

**Basic Commands:**
```redis
# Store data
SET user "Ram"

# Get data
GET user

# Delete data
DEL user

# Check all keys
KEYS *

# Exit CLI
EXIT
```

**Stop Service (Optional):**
```powershell
Stop-Service Memurai
```

---

## 3. Environment Configuration

```cmd
copy .env.example .env
copy frontend\.env.example frontend\.env
```

Edit `.env` file:

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/resume_optimizer
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-min-32-characters
GITHUB_TOKEN=your_github_token_here
GITHUB_AI_MODEL=gpt-4o
GITHUB_AI_ENDPOINT=https://models.inference.ai.azure.com
FRONTEND_URL=http://localhost:5173
```

Edit `frontend\.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## 4. Backend Setup

```cmd
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
```

Start backend server:

```cmd
uvicorn app.main:app --reload --port 8000
```

Verify: http://localhost:8000/health

---

## 5. Celery Worker (New Terminal)

```cmd
cd backend
venv\Scripts\activate
celery -A app.tasks.celery_app worker --loglevel=info --pool=solo
```

Note: `--pool=solo` is required for Windows.

---

## 6. Frontend Setup (New Terminal)

```cmd
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## Running Services

You need 3 terminals running simultaneously:

| Terminal | Command | URL |
|----------|---------|-----|
| 1 | `cd backend && venv\Scripts\activate && uvicorn app.main:app --reload` | http://localhost:8000 |
| 2 | `cd backend && venv\Scripts\activate && celery -A app.tasks.celery_app worker --loglevel=info --pool=solo` | - |
| 3 | `cd frontend && npm run dev` | http://localhost:5173 |

API Docs: http://localhost:8000/api/docs

Stop services: Press `Ctrl+C` in each terminal.

---

---

## Troubleshooting

### PostgreSQL Issues

**Connection refused (port 5432)**
```cmd
# Check if service is running
sc query postgresql-x64-15

# Start service
net start postgresql-x64-15
```

**Password authentication failed**
- Check `.env` DATABASE_URL password matches PostgreSQL password
- Format: `postgresql+asyncpg://postgres:YOUR_PASSWORD@localhost:5432/resume_optimizer`

**Database does not exist**
```cmd
psql -U postgres -c "CREATE DATABASE resume_optimizer;"
```

**Port already in use**
```cmd
# Check what's using port 5432
netstat -ano | findstr :5432

# Kill process (replace PID)
taskkill /PID <PID> /F
```

### Redis Issues

**Connection refused (port 6379)**
```cmd
# Check if Memurai service is running
sc query memurai

# Start service
net start memurai
```

**Redis not installed**
- Install Memurai: https://www.memurai.com/get-memurai
- Or use WSL2/Docker (see Redis Setup section)

**Port already in use**
```cmd
# Check what's using port 6379
netstat -ano | findstr :6379

# Kill process (replace PID)
taskkill /PID <PID> /F
```

### Backend Issues

**500 Internal Server Error on /register**

Check backend terminal logs for detailed error. Common causes:

1. **Database connection failed:**
```cmd
# Test database connection
psql -U postgres -d resume_optimizer -c "SELECT 1;"
```

2. **Redis connection failed:**
```cmd
# Test Redis connection
memurai-cli ping
```

3. **Missing environment variables:**
```cmd
# Check .env file exists and has correct values
type .env
```

4. **Database tables not created:**
```cmd
cd backend
venv\Scripts\activate
alembic upgrade head
```

5. **Check backend logs:**
Look at the terminal running `uvicorn` for the actual error message. Common errors:
- `asyncpg.exceptions.InvalidCatalogNameError` → Database doesn't exist
- `redis.exceptions.ConnectionError` → Redis not running
- `sqlalchemy.exc.OperationalError` → Wrong database password

**alembic command not found**
- Activate virtual environment first: `venv\Scripts\activate`

**Module not found errors**
```cmd
cd backend
venv\Scripts\activate
pip install -r requirements.txt
```

**Database migration fails**
- Ensure PostgreSQL is running
- Verify database exists
- Check DATABASE_URL in `.env`

### Celery Issues

**Tasks stuck in PENDING**
- Ensure Redis/Memurai is running: `memurai-cli ping`
- Check REDIS_URL in `.env`
- Restart Celery worker

**Worker crashes immediately**
- Use `--pool=solo` flag on Windows
- Check Redis connection

**Tasks not being picked up**
```cmd
# Check Celery can connect to Redis
cd backend
venv\Scripts\activate
python -c "from app.tasks.celery_app import celery_app; print(celery_app.control.inspect().active())"
```

### Frontend Issues

**401/403 errors**
- Verify backend is running on port 8000
- Check `frontend\.env` has correct API URL: `VITE_API_BASE_URL=http://localhost:8000/api/v1`

**Module not found**
```cmd
cd frontend
npm install
```

**Port 5173 already in use**
```cmd
# Kill process using port 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### General Debugging

**Check all services are running:**
```cmd
# PostgreSQL
psql -U postgres -c "SELECT version();"

# Redis
memurai-cli ping

# Backend
curl http://localhost:8000/health

# Frontend
curl http://localhost:5173
```

**View logs:**
- Backend: Check terminal running uvicorn
- Celery: Check terminal running celery worker
- PostgreSQL: `C:\Program Files\PostgreSQL\15\data\log\`
- Memurai: Windows Event Viewer → Application logs

---

## Quick Debugging Checklist

When you get errors, check these in order:

### 1. Services Running?
```cmd
# PostgreSQL
sc query postgresql-x64-15

# Redis/Memurai
sc query memurai
```

### 2. Can Connect to Services?
```cmd
# PostgreSQL
psql -U postgres -d resume_optimizer -c "SELECT 1;"

# Redis
memurai-cli ping
```

### 3. Database Tables Exist?
```cmd
cd backend
venv\Scripts\activate
alembic current
```
Should show a migration hash. If empty, run: `alembic upgrade head`

### 4. Environment Variables Correct?
```cmd
# Check .env file
type .env

# Verify DATABASE_URL format:
# postgresql+asyncpg://postgres:YOUR_PASSWORD@localhost:5432/resume_optimizer

# Verify REDIS_URL:
# redis://localhost:6379/0
```

### 5. Backend Logs
Check the terminal running `uvicorn` for error details. Look for:
- Connection errors
- Import errors
- Configuration errors

### 6. Test Backend Health
```cmd
curl http://localhost:8000/health
```
Should return: `{"status":"healthy","version":"1.0.0"}`

### 7. Test Registration Manually
```cmd
curl -X POST http://localhost:8000/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"Test123!\",\"full_name\":\"Test User\"}"
```

---

## Database Migrations

```cmd
cd backend
venv\Scripts\activate

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one migration
alembic downgrade -1

# View migration history
alembic history
```

---

## Production Deployment

### Backend

```cmd
# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start with gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

# Start Celery worker
celery -A app.tasks.celery_app worker --loglevel=info
```

### Frontend

```cmd
# Build for production
npm run build

# Serve dist folder with nginx or any static server
```

Environment variables should be set via system environment or .env file in production.
