# TaskPilot

TaskPilot is a full-stack project and task manager built with React, FastAPI, and PostgreSQL. It provides authenticated project and task management with a Kanban board and a grid view.

## Features

- Register and sign in with an email address or username.
- Create projects and manage tasks, priorities, statuses, and due dates.
- Organize work in Kanban or grid view; drag tasks between statuses.
- Switch between light and dark themes; the preference is saved in the browser.
- Hear a short sound when a task is moved to In Progress or Completed (browser audio must be enabled).
- Check service health and readiness, trace requests with request IDs, and scrape Prometheus metrics.
- Run the development stack with Docker Compose or build the production image with Docker.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| API | FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy |
| Authentication | JWT with python-jose; Passlib and bcrypt for password hashing |
| Operations | Docker, Docker Compose, Nginx, Prometheus client |

## Quick Start

### Prerequisites

- Docker with the Compose v2 plugin
- Node.js 18+ and Python 3.11+ for running services locally

### Run the full development stack

```bash
git clone https://github.com/Sayeem3051/Taskpilot-cloud-deployment.git
cd Taskpilot-cloud-deployment
docker compose up --build
```

Open:

- App: http://localhost:3000
- API: http://localhost:8000
- Interactive API docs: http://localhost:8000/docs
- Nginx reverse proxy: http://localhost

The PostgreSQL data is stored in the `postgres_data` Docker volume and remains after `docker compose down`. Use `docker compose down -v` only when you intentionally want to delete that database.

### Run frontend and backend locally

Start the Compose PostgreSQL service:

```bash
docker compose up -d db
```

In a terminal, configure and start the backend:

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env`. When running FastAPI outside Docker, change the database hostname in `DATABASE_URL` from `db` to `localhost`, and replace the example `SECRET_KEY` with a development-only random value. Then run:

```bash
uvicorn main:app --reload
```

In another terminal, run the frontend:

```bash
cd frontend
npm ci
npm run dev
```

The frontend defaults to `http://localhost:8000` for the API. Set `VITE_API_URL` if your backend uses a different address.

## 📁 Project Structure

```
taskpilot/
├── backend/                 # FastAPI backend
│   ├── main.py             # Application entry point
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── tests/              # Backend tests
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Backend container
├── frontend/               # React frontend
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies and scripts
│   └── Dockerfile          # Frontend container
├── nginx/                  # Nginx configuration
│   └── nginx.conf          # Reverse proxy config
├── docker-compose.yml      # Development orchestration
├── Dockerfile              # Production multi-stage build
└── README.md               # This file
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
docker compose up --build
docker compose ps
docker compose logs -f backend
docker compose down
```

### Production image

```bash
docker build -t taskpilot:latest .
```

The production image needs a reachable PostgreSQL database and securely configured `DATABASE_URL` and `SECRET_KEY` values. Do not use the development credentials or placeholder signing key from `docker-compose.yml` in a deployed environment.

## 🔧 Configuration

The backend reads `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, and `LOG_LEVEL`. See [`backend/.env.example`](backend/.env.example) for the local template. Docker Compose supplies its own development database settings; its database hostname is `db` inside the Compose network. When running the backend directly on your machine, use `localhost` as the database hostname instead.

The frontend reads `VITE_API_URL` and defaults to `http://localhost:8000`.

Keep real secrets in local environment files or a deployment secret manager. Do not commit `.env` files.

## 🧪 Tests and health checks

Run the backend tests after installing its requirements:

```bash
cd backend
python -m unittest discover -s tests -v
```

Build the frontend:

```bash
cd frontend
npm ci
npm run build
```

With Docker Compose running, verify the health and observability endpoints:

```bash
curl -i http://localhost:8000/health/live
curl -i http://localhost:8000/health/ready
curl -i http://localhost:8000/metrics
```

`/health/live` checks that the API is running. `/health/ready` checks the database and returns `503` if it is unavailable. The Compose backend health check uses the readiness endpoint. `/metrics` exposes Prometheus-compatible request counts and durations. Every API response includes an `X-Request-ID` header; application logs are JSON and avoid logging request bodies, passwords, tokens, and query strings.