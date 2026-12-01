# TaskPilot Backend - FastAPI Application
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from logging_config import configure_logging
from middleware import ObservabilityMiddleware
from routes import auth_router, health_router, metrics_router, projects_router, tasks_router

configure_logging()
environment = os.getenv("ENVIRONMENT", "development").strip().lower()
auto_create_tables = os.getenv("AUTO_CREATE_TABLES", "true").strip().lower() in {
    "1",
    "true",
    "yes",
    "on",
}
if environment in {"prod", "production"} and auto_create_tables:
    raise RuntimeError(
        "AUTO_CREATE_TABLES must be disabled in production; apply database migrations instead"
    )
if auto_create_tables:
    Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskPilot API",
    version="1.0.0",
    description="A minimal task management API for teams"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # React dev server
        "http://localhost:80",    # Nginx
        "http://frontend:3000",   # Docker frontend service
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID"],
)

# Include routers
app.include_router(auth_router)
app.include_router(health_router)
app.include_router(metrics_router)
app.include_router(projects_router)
app.include_router(tasks_router)
app.add_middleware(ObservabilityMiddleware)

@app.get("/")
async def root():
    return {
        "message": "TaskPilot API is running!",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}