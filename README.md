# 🚀 TaskPilot

**TaskPilot** is a minimal, full-stack task manager application for teams create using Rovodev as vibe coded application. Built with **React**, **FastAPI**, and **PostgreSQL**, it supports user authentication, project-based task management, and collaborative task assignments.

## 🧩 Features

- 🔐 User Authentication (JWT-based)
- 📁 Project and Task Management
- 👥 Assign tasks to team members
- ✅ Mark tasks as completed
- 🗂 Filter tasks by project or status
- 📦 Multi-stage Docker build
- 🐳 Docker Compose setup for dev & prod

## 🛠️ Tech Stack

| Layer        | Tech                           |
|--------------|--------------------------------|
| Frontend     | React + Vite + Tailwind CSS    |
| Backend      | FastAPI + Pydantic             |
| Database     | PostgreSQL                     |
| ORM          | SQLAlchemy                     |
| Auth         | JWT (PyJWT)                    |
| DevOps       | Docker, Docker Compose, Nginx  |

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd taskpilot
   ```

2. **Start with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

### Local Development

#### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
taskpilot/
├── backend/                 # FastAPI backend
│   ├── main.py             # Application entry point
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Backend container
├── frontend/               # React frontend
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies
│   └── Dockerfile          # Frontend container
├── nginx/                  # Nginx configuration
│   └── nginx.conf          # Reverse proxy config
├── docker-compose.yml      # Development orchestration
├── Dockerfile              # Production multi-stage build
└── README.md              # This file
```

## 🌐 API Endpoints

### 🔑 Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `GET /api/me` - Get current user

### ☁️ Health and Observability
- `GET /health/live` - Liveness check; returns `200` while the API is serving requests.
- `GET /health/ready` - Readiness check; returns `200` when the configured database responds to `SELECT 1`, otherwise `503`.
- `GET /metrics` - Prometheus text exposition for request totals and durations. Scrape this endpoint from your Prometheus server.
- Every HTTP response includes an `X-Request-ID` UUID. Application request logs are JSON and include the request ID, route, status, and duration; request bodies, passwords, tokens, and query strings are not logged.

### 📁 Projects
- `POST /api/projects/` - Create project
- `GET /api/projects/` - List projects
- `GET /api/projects/{id}` - Get project
- `DELETE /api/projects/{id}` - Delete project

### ✅ Tasks
- `POST /api/tasks/` - Create task
- `GET /api/tasks/` - List tasks
- `PATCH /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

## 🐳 Docker Commands

### Development
```bash
# Start all services
docker-compose up

# Rebuild and start
docker-compose up --build

# Stop all services
docker-compose down

# View logs
docker-compose logs -f [service-name]
```

### Production
```bash
# Build production image
docker build -t taskpilot:latest .

# Run production container
docker run -p 8000:8000 taskpilot:latest
```

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://taskpilot_user:taskpilot_password@db:5432/taskpilot

# JWT
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Frontend
VITE_API_URL=http://localhost:8000
```

### Verify health, metrics, and request IDs

With Docker Compose running, check:

```bash
curl -i http://localhost:8000/health/live
curl -i http://localhost:8000/health/ready
curl -i http://localhost:8000/metrics
```

The health responses include JSON bodies; both health routes return an `X-Request-ID` response header. The backend Compose service uses `/health/ready` as its container health check.

Run the backend's standard-library tests locally:

```bash
cd backend
python -m unittest discover -s tests -v
```

## 📝 License

This project is open source and available under the [MIT License](LICENSE).