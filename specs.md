# 🚀 TaskPilot

**TaskPilot** is a minimal, full-stack task manager application for teams. Built with **React**, **FastAPI**, and **PostgreSQL**, it supports user authentication, project-based task management, and collaborative task assignments. Designed for learning and practicing **multi-stage Docker builds** and **container orchestration** using Docker Compose.

---

## 🧩 Features

- 🔐 User Authentication (JWT-based)
- 📁 Project and Task Management
- 👥 Assign tasks to team members
- ✅ Mark tasks as completed
- 🗂 Filter tasks by project or status
- 📦 Multi-stage Docker build
- 🐳 Docker Compose setup for dev & prod

---

## 🛠️ Tech Stack

| Layer        | Tech                           |
|--------------|--------------------------------|
| Frontend     | React + Vite + Tailwind CSS    |
| Backend      | FastAPI + Pydantic             |
| Database     | PostgreSQL                     |
| ORM          | SQLAlchemy or Tortoise ORM     |
| Auth         | JWT (PyJWT / fastapi-jwt-auth) |
| DevOps       | Docker, Docker Compose, Nginx  |

---

## 📦 Project Structure

```bash
taskpilot/
├── backend/
│   ├── main.py
│   ├── models/
│   ├── routes/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── public/
│   └── vite.config.js
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
└── Dockerfile
```

## 🌐 API Endpoints
### 🔑 Auth
-   POST /api/register
-   POST /api/login
-   GET /api/me — Get current user

### 📁 Projects
-   POST /api/projects/
-   GET /api/projects/
-   GET /api/projects/{id}
-   DELETE /api/projects/{id}

### ✅ Tasks
-   POST /api/tasks/
-   GET /api/tasks/
-   PATCH /api/tasks/{id}
-   DELETE /api/tasks/{id}

