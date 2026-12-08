# TaskPilot

TaskPilot is a full-stack project and task manager built with React, FastAPI, and PostgreSQL. It provides authenticated project and task management with a Kanban board and a grid view.

## Features

- Register and sign in with an email address or username.
- Create projects and manage tasks, priorities, statuses, and due dates.
- Organize work in Kanban or grid view; drag tasks between statuses.
- Switch between light and dark themes; the preference is saved in the browser.
- Hear a short sound when a task is moved to In Progress or Completed (browser audio must be enabled).
- Check service health and readiness, trace requests with request IDs, and scrape Prometheus metrics.
- Run the development stack with Docker Compose or test the production-style multi-container stack locally.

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

## AWS cloud architecture

![TaskPilot Cloud Operations Architecture](docs/08-Additional-Resources/Architecture.png)

The application was deployed in AWS in the `ap-southeast-2` (Sydney) Region using a three-tier VPC design.

| Tier | Subnets | Deployed components | Purpose |
|---|---|---|---|
| Web tier | Public: `10.0.1.0/24`, `10.0.2.0/24` | Internet-facing Application Load Balancer and frontend EC2 running the React/Nginx container | Receives browser traffic and serves the frontend |
| Application tier | Private: `10.0.3.0/24`, `10.0.4.0/24` | Internal Application Load Balancer and backend EC2 running FastAPI | Handles authenticated API requests |
| Database tier | Private: `10.0.5.0/24`, `10.0.6.0/24` | Amazon RDS for PostgreSQL | Stores application data without public database access |

**Request flow:** User → external ALB → frontend EC2/Nginx → internal ALB → backend EC2/FastAPI → private RDS PostgreSQL.

The frontend Nginx configuration proxies API requests to the internal load balancer. The backend connects to RDS from the private application tier. Security groups restrict communication between tiers.

### Deployment and delivery

- GitHub Actions runs CI for pushes and pull requests targeting `main`.
- After a successful push-to-`main` CI run, the CD workflow authenticates to AWS using GitHub OIDC, builds the frontend and backend Docker images, and pushes commit-SHA-tagged images to Amazon ECR.
- The workflow deploys the backend and frontend to their EC2 instances using AWS Systems Manager Run Command (SSM).
- Deployment scripts check container health and attempt to restore the previous container if the new container fails its health check.
- EC2 instances use IAM instance roles; the workflow does not rely on long-lived AWS access keys.

### Monitoring and observability

A separate private monitoring EC2 instance runs Prometheus and Grafana. Node Exporter runs on the frontend and backend instances to expose host-level metrics. cAdvisor was also deployed, but Docker container-level metrics were not fully available with the host's Docker/containerd storage configuration; this limitation is recorded rather than presenting those metrics as complete.

Additional monitoring components:
- **Prometheus:** scrapes Node Exporter metrics from the application instances.
- **Grafana:** visualizes infrastructure metrics, including CPU, memory, disk, network and instance availability.
- **Amazon CloudWatch:** collects EC2 metrics and application, Docker and Nginx logs.
- **Amazon SNS:** delivers monitoring alert notifications by email.

Grafana is accessed through an SSM port-forwarding session; its web port is not exposed publicly.

### Load testing and observed results

Locust was used from a separate local test environment against the external ALB.

Two different test types were performed and should not be confused:

1. **Dashboard route test:** sent repeated GET requests to `/dashboard`. The recorded 1,500-user run completed 19,212 requests with 0 failures, an average response time of 312.21 ms and a 95th-percentile response time of 450 ms. This is a frontend route test; it does not demonstrate that 1,500 users can perform full application workflows or database-backed operations.
2. **Authenticated API test:** each simulated user logged in and then made read-only requests to `/api/me`, `/api/projects/`, `/api/tasks/` and `/health/ready`. A high-load run recorded 5,225 requests and 3 failures. The failures observed were two readiness-check HTTP 503 responses and one login HTTP 500 response. The run also recorded long outlier response times (up to 32,144 ms).

A separate 100-user API run recorded 1,761 requests with 0 failures, an average response time of 351.22 ms and a 95th-percentile response time of 860 ms.

These are test observations from this project environment, not a production capacity guarantee or a formal benchmark. The API test exposed intermittent failures under higher load, so the results should be reported transparently.

### Scope and limitations

- The deployed design uses the three application tiers described above.
- **Auto Scaling Group:** not implemented; it is shown only as a possible future enhancement in the architecture diagram.
- The monitoring stack provides host-level metrics, but cAdvisor container-level metrics were not fully available in this environment.
- The Locust dashboard test exercised the dashboard route only. The authenticated API test exercised read-only endpoints and did not simulate complete user workflows with task/project writes.
- Load-test results are environment-specific and should not be represented as a guaranteed number of supported concurrent production users.

## 📁 Project Structure

```
taskpilot/
├── backend/                 # FastAPI backend
│   ├── main.py             # Application entry point
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── tests/              # Backend tests
│   ├── requirements.txt    # Python dependencies
│   ├── Dockerfile          # Production backend image
│   └── Dockerfile.dev      # Development backend image
├── frontend/               # React frontend
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── package.json        # Node dependencies and scripts
│   ├── Dockerfile          # Production Nginx/static frontend image
│   └── Dockerfile.dev      # Vite development image
├── nginx/                  # Nginx configuration
│   ├── nginx.conf          # Production static-file and API proxy config
│   └── nginx.dev.conf      # Development proxy config
├── docker-compose.yml      # Development orchestration
├── docker-compose.prod.yml # Production-style local orchestration
├── .env.prod.example       # Safe local Compose configuration template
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

### Production-style local stack

This Compose file uses a local PostgreSQL container to test the production image layout. It does not publish the database or backend ports to the host. The only host port is the Nginx frontend, `8080` by default.

Copy the example file, replace the example database password in both places, and generate a new JWT secret. The database password should be URL-safe (hex characters work) because it also appears in `DATABASE_URL`.

```bash
Copy-Item .env.prod.example .env.prod
notepad .env.prod
```

PowerShell command to generate a random JWT secret:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Paste the generated value into `SECRET_KEY` in `.env.prod`, then build and start the stack:

```powershell
docker compose --env-file .env.prod -f docker-compose.prod.yml config
docker compose --env-file .env.prod -f docker-compose.prod.yml build
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d
docker compose --env-file .env.prod -f docker-compose.prod.yml ps
docker compose --env-file .env.prod -f docker-compose.prod.yml logs -f
```

The Postgres data lives in the named `taskpilot-prod_postgres_data` volume. `docker compose ... stop` followed by `up -d` preserves it. `docker compose ... down` also leaves named volumes in place; **do not use `down -v` unless you intentionally want to permanently delete the database volume**.

The root `Dockerfile` is retained as a legacy single-container build and is not used by the current CI/CD or production-style Compose setup. Use the separate backend and frontend images instead.

## 🔧 Configuration

The backend reads `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `LOG_LEVEL`, `ENVIRONMENT`, and `AUTO_CREATE_TABLES`. See [`backend/.env.example`](backend/.env.example) for local development and [`.env.prod.example`](.env.prod.example) for the production-style local Compose stack. Production-style Compose passes required credentials from `.env.prod`; do not commit a filled-in `.env.prod` file.

The frontend reads `VITE_API_URL` at build time. The production image sets it to `/`, so browser API requests use the same origin and Nginx proxies `/api/` to FastAPI. The development Compose file points directly to `http://localhost:8000`.

The production Docker Compose file requires non-empty database credentials, `DATABASE_URL`, `SECRET_KEY`, `ENVIRONMENT`, and `AUTO_CREATE_TABLES`; it fails early if they are missing. Generate a unique `SECRET_KEY` and never use the examples in a deployed environment. The production-style local stack uses `ENVIRONMENT=local-compose` and `AUTO_CREATE_TABLES=true` so a fresh local database can be tested. For real production, use `ENVIRONMENT=production` and disable automatic table creation after a migration has been prepared and applied.

The web app and API are served from the same Nginx origin, so production browser requests do not need cross-origin CORS access. FastAPI retains its restricted localhost development allowlist; it does not allow arbitrary origins.

`main.py` now calls `Base.metadata.create_all()` only when `AUTO_CREATE_TABLES` is enabled and refuses to start in production with that flag enabled. Production schema changes are managed with Alembic instead.

The production-style Nginx proxy exposes the liveness and readiness routes, but not `/metrics` or the backend port. To scrape metrics, add a trusted monitoring service to the private Docker network rather than publishing the backend port publicly.

## Database migrations

Alembic is configured in [`backend/alembic.ini`](backend/alembic.ini), with its environment in [`backend/alembic/env.py`](backend/alembic/env.py) and revision scripts in `backend/alembic/versions/`. The environment imports `models`, whose package initializer registers the `User`, `Project`, and `Task` models on `Base.metadata`. Alembic reads `DATABASE_URL` from the process environment or `backend/.env`; credentials are not stored in `alembic.ini`.

The initial revision creates the three application tables, their primary and foreign keys, indexes, PostgreSQL enum types, and timestamp defaults. It is forward-only: its downgrade intentionally refuses to drop the schema and risk deleting application data.

Run commands from the `backend` directory after activating the backend virtual environment and setting `DATABASE_URL` to a **disposable development/test database**:

```powershell
$env:DATABASE_URL = 'postgresql://user:password@localhost:5432/taskpilot'
alembic upgrade head
alembic current
alembic history
alembic check
```

`upgrade head` applies unapplied revisions; `current` reports the database revision; `history` lists revisions; and `check` compares the live schema with the SQLAlchemy models. To create a future revision, change the models, then run:

```powershell
alembic revision --autogenerate -m "describe the schema change"
```

Review the generated file under `alembic/versions/` before committing or applying it. Autogeneration is a draft, not a substitute for reviewing data migrations, defaults, constraints, enum changes, and potential table locks. Apply reviewed revisions with `alembic upgrade head`.

**Existing databases need a baseline decision.** Do not run this initial `upgrade head` against a database whose tables were previously created with `create_all()`; it will attempt to create tables that already exist. Back up the database, compare its actual tables, columns, indexes, constraints, and enum values with the initial revision, and rehearse the procedure on a restored copy. Only if they match exactly, mark that existing schema as managed with `alembic stamp head` (which records the revision without running DDL). `stamp` does not verify or repair the schema. If anything differs, prepare and review a safe reconciliation migration instead; do not stamp or deploy based on assumptions.

For AWS, run `alembic upgrade head` as a one-off release step using the same backend image and a secure `DATABASE_URL` for RDS. Wait for the migration command to succeed before starting or replacing FastAPI instances. Then run the application with `ENVIRONMENT=production` and `AUTO_CREATE_TABLES=false`. Keep credentials in the deployment secret store, and take a verified backup before production schema changes. This repository does not create AWS resources or configure that release runner.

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

For the production-style stack, these PowerShell checks go through Nginx:

```powershell
(docker compose --env-file .env.prod -f docker-compose.prod.yml ps)
(Invoke-WebRequest -UseBasicParsing http://localhost:8080/).StatusCode
Invoke-RestMethod http://localhost:8080/health/live
Invoke-RestMethod http://localhost:8080/health/ready
docker compose --env-file .env.prod -f docker-compose.prod.yml exec db sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
docker compose --env-file .env.prod -f docker-compose.prod.yml logs --tail 100
```

To exercise registration, login, project/task operations, and persistence:

```powershell
$base = 'http://localhost:8080'
$username = 'tp_' + [guid]::NewGuid().ToString('N').Substring(0, 10)
$password = 'LocalOnlyPassw0rd!'
$registerBody = @{
    email = "$username@example.com"
    username = $username
    full_name = 'TaskPilot Docker Test'
    password = $password
} | ConvertTo-Json -Compress
Invoke-RestMethod -Uri "$base/api/register" -Method Post -ContentType 'application/json' -Body $registerBody

$loginBody = @{ username = $username; password = $password } | ConvertTo-Json -Compress
$token = (Invoke-RestMethod -Uri "$base/api/login" -Method Post -ContentType 'application/json' -Body $loginBody).access_token
$headers = @{ Authorization = "Bearer $token" }

$projectBody = @{ name = 'Docker persistence test'; description = 'Local validation' } | ConvertTo-Json -Compress
$project = Invoke-RestMethod -Uri "$base/api/projects/" -Method Post -Headers $headers -ContentType 'application/json' -Body $projectBody
$taskBody = @{ title = 'Verify persistent storage'; project_id = $project.id; status = 'todo'; priority = 'medium' } | ConvertTo-Json -Compress
$task = Invoke-RestMethod -Uri "$base/api/tasks/" -Method Post -Headers $headers -ContentType 'application/json' -Body $taskBody

# Stop/start containers without deleting the database volume.
docker compose --env-file .env.prod -f docker-compose.prod.yml stop
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d

$ready = $false
for ($attempt = 0; $attempt -lt 30; $attempt++) {
    try {
        Invoke-RestMethod -Uri "$base/health/ready" -TimeoutSec 3 | Out-Null
        $ready = $true
        break
    } catch {
        Start-Sleep -Seconds 2
    }
}
if (-not $ready) { throw 'TaskPilot did not become ready after restart.' }

$token = (Invoke-RestMethod -Uri "$base/api/login" -Method Post -ContentType 'application/json' -Body $loginBody).access_token
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "$base/api/projects/$($project.id)" -Headers $headers
Invoke-RestMethod -Uri "$base/api/tasks/?project_id=$($project.id)" -Headers $headers
```

The final two requests should still return the project and task created before the restart. This demonstrates that PostgreSQL data is on the named volume rather than inside a disposable container.

## GitHub Actions CI/CD

The workflows in `.github/workflows/` automate validation, image publishing and deployment.

### Continuous integration (`ci.yml`)

Runs on pushes to `main` and pull requests targeting `main`. It:
- Installs backend dependencies and runs backend unit tests.
- Installs frontend dependencies and builds the React frontend.
- Builds the backend and frontend Docker images to validate their Dockerfiles.

### Continuous delivery (`cd.yml`)

The CD workflow starts after the `CI` workflow completes. It proceeds only when CI succeeded for a push to this repository's `main` branch. It:
1. Authenticates to AWS using GitHub Actions OIDC.
2. Builds and pushes backend and frontend images to Amazon ECR, tagged with the source commit SHA.
3. Deploys the backend and frontend containers to their EC2 instances through AWS Systems Manager Run Command (SSM).
4. Waits for container health checks and attempts rollback to the previous container if a new container fails its health check.
5. Reports the deployed image references in the GitHub Actions run summary.

### GitHub configuration

Configure these settings under **Settings → Secrets and variables → Actions**:

| Name | Type | Purpose |
|---|---|---|
| `AWS_ROLE_TO_ASSUME` | Secret | ARN of the IAM role trusted for this repository's GitHub OIDC identity |
| `AWS_REGION` | Variable | AWS Region containing the ECR repositories |
| `ECR_BACKEND_REPOSITORY` | Variable | Backend ECR repository name |
| `ECR_FRONTEND_REPOSITORY` | Variable | Frontend ECR repository name |

The AWS IAM role trust policy should be restricted to this repository and the intended branch. The role needs the permissions required to authenticate to ECR and push the two images. EC2 instance roles provide the permissions required by the instances to retrieve images and operate with SSM. Do not store AWS access keys, database passwords or application secrets in the repository.

### Verify a deployment

1. Push a change to `main`.
2. Open the repository's **Actions** tab and confirm the CI workflow succeeds.
3. Confirm the CD workflow runs after CI.
4. Check that both image-publishing steps succeed and that the SSM deployment steps report successful container health checks.
5. Open the application and verify the frontend and API are responding.

A green workflow run is useful evidence, but it does not replace checking application behavior after deployment.
