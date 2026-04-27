# AI Resume Optimizer

A production-ready, AI-powered ATS Resume Optimization SaaS platform built with React and FastAPI.

## 🚀 Features

- **AI-Powered Optimization**: Uses Anthropic Claude to optimize resumes for specific job descriptions
- **ATS Compliance**: Ensures resumes pass through major ATS systems (Workday, Greenhouse, Lever, etc.)
- **Match Analysis**: Provides detailed match scores and keyword analysis
- **Multiple Export Formats**: PDF, DOCX, and plain text exports
- **Subscription Management**: Freemium model with Stripe integration
- **Real-time Processing**: Celery-based async optimization with progress tracking
- **Modern UI/UX**: Premium SaaS design with responsive layout

## 🛠 Tech Stack

### Frontend
- **React 18** with Vite
- **Manual CSS** (no frameworks) with modern design system
- **React Router v6** for routing
- **TanStack Query v5** for server state management
- **Zustand** for client state management
- **React Hook Form + Zod** for form validation
- **Axios** for HTTP requests

### Backend
- **FastAPI** (async) with Python 3.11+
- **PostgreSQL 15** with SQLAlchemy 2.0 (async)
- **Redis 7** for caching and job queue
- **Celery** for background tasks
- **Anthropic Claude API** for AI optimization
- **Stripe** for payments
- **Alembic** for database migrations

### Infrastructure
- **Docker Compose** for local development
- **JWT** authentication with refresh tokens
- **Rate limiting** and security middleware
- **Comprehensive error handling**

## 📋 Prerequisites

- Python 3.11+
- Node.js 18+
- Docker and Docker Compose
- PostgreSQL 15
- Redis 7

## 🚀 Quick Start

### 1. Clone and Setup Environment

```bash
git clone <repository-url>
cd ai-resume-optimizer

# Copy environment files
cp .env.example .env
cp frontend/.env.example frontend/.env

# Fill in your API keys in .env:
# - ANTHROPIC_API_KEY (required for AI features)
# - STRIPE_SECRET_KEY (for payments)
# - SECRET_KEY (generate a secure 32+ character string)
```

### 2. Start Infrastructure Services

```bash
# Start PostgreSQL and Redis
docker-compose up -d
```

### 3. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

### 4. Start Celery Worker (New Terminal)

```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Start Celery worker
celery -A app.tasks.celery_app worker --loglevel=info
```

### 5. Frontend Setup (New Terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🌐 Application URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs
- **Health Check**: http://localhost:8000/health

## 📁 Project Structure

```
ai-resume-optimizer/
├── docker-compose.yml          # Infrastructure services
├── .env.example               # Environment variables template
├── README.md                  # This file
│
├── backend/                   # FastAPI backend
│   ├── app/
│   │   ├── main.py           # FastAPI application entry
│   │   ├── config.py         # Settings and configuration
│   │   ├── database.py       # Database connection and session
│   │   ├── dependencies.py   # FastAPI dependency injection
│   │   │
│   │   ├── models/           # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── resume.py
│   │   │   └── optimization.py
│   │   │
│   │   ├── schemas/          # Pydantic schemas
│   │   │   ├── auth.py
│   │   │   ├── user.py
│   │   │   ├── resume.py
│   │   │   └── optimization.py
│   │   │
│   │   ├── routers/          # API route handlers
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── resumes.py
│   │   │   └── optimizations.py
│   │   │
│   │   ├── services/         # Business logic
│   │   │   ├── ai_optimizer.py
│   │   │   ├── ats_validator.py
│   │   │   └── resume_parser.py
│   │   │
│   │   ├── core/             # Core utilities
│   │   │   ├── security.py
│   │   │   ├── exceptions.py
│   │   │   └── middleware.py
│   │   │
│   │   └── tasks/            # Celery background tasks
│   │       ├── celery_app.py
│   │       └── optimization_tasks.py
│   │
│   ├── alembic/              # Database migrations
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile           # Docker configuration
│
└── frontend/                 # React frontend
    ├── src/
    │   ├── main.jsx         # React application entry
    │   ├── App.jsx          # Main app component with routing
    │   │
    │   ├── styles/          # CSS files
    │   │   └── global.css   # Design system and global styles
    │   │
    │   ├── components/      # Reusable React components
    │   │   ├── ui/          # Basic UI components
    │   │   │   ├── Button/
    │   │   │   └── Input/
    │   │   │
    │   │   └── layout/      # Layout components
    │   │       ├── AppShell/
    │   │       ├── Sidebar/
    │   │       ├── TopNav/
    │   │       └── AuthLayout/
    │   │
    │   ├── pages/           # Page components
    │   │   ├── Landing/
    │   │   ├── Auth/
    │   │   ├── Dashboard/
    │   │   ├── BaseResume/
    │   │   ├── Optimize/
    │   │   ├── History/
    │   │   └── Settings/
    │   │
    │   ├── store/           # Zustand state management
    │   │   ├── authStore.js
    │   │   ├── resumeStore.js
    │   │   └── uiStore.js
    │   │
    │   └── api/             # API client and endpoints
    │       ├── client.js
    │       ├── auth.api.js
    │       ├── resumes.api.js
    │       └── optimizations.api.js
    │
    ├── package.json         # Node.js dependencies
    └── vite.config.js      # Vite configuration
```

## 🔧 Development

### Database Migrations

```bash
cd backend

# Create a new migration
alembic revision --autogenerate -m "Description of changes"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1
```

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Code Quality

```bash
# Backend linting
cd backend
black .
isort .

# Frontend linting
cd frontend
npm run lint
```

## 🔐 Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/resume_optimizer

# Redis
REDIS_URL=redis://localhost:6379/0

# Security
SECRET_KEY=your-super-secret-jwt-key-change-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=30

# AI Service
ANTHROPIC_API_KEY=sk-ant-your-api-key

# Payments
STRIPE_SECRET_KEY=sk_test_your-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@email.com
EMAIL_PASSWORD=your-app-password

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend (frontend/.env)
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key
```

## 🚀 Production Deployment

### Backend Deployment
1. Set up PostgreSQL and Redis instances
2. Configure environment variables for production
3. Run database migrations: `alembic upgrade head`
4. Deploy FastAPI app with gunicorn: `gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker`
5. Start Celery workers: `celery -A app.tasks.celery_app worker`

### Frontend Deployment
1. Build the app: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables for production API URL

## 📊 API Documentation

The API documentation is automatically generated and available at:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

### Key Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user

#### Resumes
- `GET /api/v1/resumes` - List user's resumes
- `POST /api/v1/resumes` - Create new resume
- `GET /api/v1/resumes/{id}` - Get specific resume
- `PUT /api/v1/resumes/{id}` - Update resume
- `POST /api/v1/resumes/upload` - Upload and parse resume file

#### Optimizations
- `POST /api/v1/optimizations` - Start new optimization
- `GET /api/v1/optimizations` - List optimizations
- `GET /api/v1/optimizations/{id}` - Get optimization details
- `GET /api/v1/optimizations/{id}/status` - Poll optimization status

## 🎨 Design System

The application uses a comprehensive design system with:
- **Color Palette**: Brand colors, semantic colors, neutral scale
- **Typography**: Inter font family with consistent sizing scale
- **Spacing**: 4px base unit with consistent spacing scale
- **Components**: Reusable UI components with variants and states
- **Responsive Design**: Mobile-first approach with breakpoints

## 🔒 Security Features

- **JWT Authentication** with access and refresh tokens
- **Password Hashing** with bcrypt
- **Rate Limiting** to prevent abuse
- **CORS Configuration** for cross-origin requests
- **Input Validation** with Pydantic schemas
- **SQL Injection Protection** with SQLAlchemy ORM
- **XSS Protection** with proper data sanitization

## 🧪 Testing

### Backend Testing
- **Unit Tests**: Test individual functions and methods
- **Integration Tests**: Test API endpoints and database operations
- **Authentication Tests**: Test JWT token handling and user flows

### Frontend Testing
- **Component Tests**: Test React components in isolation
- **Hook Tests**: Test custom React hooks
- **Integration Tests**: Test user flows and API interactions

## 📈 Performance Optimization

- **Database Indexing**: Optimized queries with proper indexes
- **Caching**: Redis caching for frequently accessed data
- **Async Processing**: Background tasks with Celery
- **Code Splitting**: Lazy loading of React components
- **Image Optimization**: Optimized assets and lazy loading

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running: `docker-compose ps`
   - Check database URL in .env file

2. **Redis Connection Error**
   - Ensure Redis is running: `docker-compose ps`
   - Check Redis URL in .env file

3. **Celery Worker Not Processing Tasks**
   - Ensure Celery worker is running
   - Check Redis connection
   - Verify task registration

4. **Frontend API Errors**
   - Check backend server is running on port 8000
   - Verify API base URL in frontend .env
   - Check CORS configuration

### Logs and Debugging

```bash
# View backend logs
uvicorn app.main:app --reload --log-level debug

# View Celery logs
celery -A app.tasks.celery_app worker --loglevel=debug

# View Docker logs
docker-compose logs postgres
docker-compose logs redis
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Make your changes and add tests
4. Run tests and linting
5. Commit your changes: `git commit -m 'Add new feature'`
6. Push to the branch: `git push origin feature/new-feature`
7. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Anthropic Claude** for AI-powered resume optimization
- **FastAPI** for the excellent async Python framework
- **React** and **Vite** for the modern frontend development experience
- **Stripe** for payment processing
- **PostgreSQL** and **Redis** for reliable data storage

---

Built with ❤️ for job seekers everywhere. Good luck with your applications!