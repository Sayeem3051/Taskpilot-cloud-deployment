from prometheus_client import CollectorRegistry, Counter, Histogram


PROMETHEUS_REGISTRY = CollectorRegistry()

HTTP_REQUESTS = Counter(
    "http_requests_total",
    "Total HTTP requests handled by TaskPilot.",
    ("method", "path", "status_code"),
    registry=PROMETHEUS_REGISTRY,
)

HTTP_REQUEST_DURATION = Histogram(
    "http_request_duration_seconds",
    "HTTP request duration in seconds.",
    ("method", "path"),
    registry=PROMETHEUS_REGISTRY,
)
