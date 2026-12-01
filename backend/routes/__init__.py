# Routes package
from .auth import router as auth_router
from .health import router as health_router
from .metrics import router as metrics_router
from .projects import router as projects_router
from .tasks import router as tasks_router

__all__ = ["auth_router", "health_router", "metrics_router", "projects_router", "tasks_router"]