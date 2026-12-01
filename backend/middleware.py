import logging
import time
from uuid import uuid4

from metrics import HTTP_REQUESTS, HTTP_REQUEST_DURATION


logger = logging.getLogger("taskpilot.http")


class ObservabilityMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        request_id = str(uuid4())
        scope.setdefault("state", {})["request_id"] = request_id
        method = scope.get("method", "UNKNOWN")
        status_code = 500
        response_started = False
        error_type = None
        started_at = time.perf_counter()

        async def send_with_request_id(message):
            nonlocal response_started, status_code

            if message["type"] == "http.response.start":
                response_started = True
                status_code = message["status"]
                headers = [
                    (name, value)
                    for name, value in message.get("headers", [])
                    if name.lower() != b"x-request-id"
                ]
                headers.append((b"x-request-id", request_id.encode("ascii")))
                message = {**message, "headers": headers}

            await send(message)

        try:
            await self.app(scope, receive, send_with_request_id)
        except Exception as error:
            error_type = type(error).__name__
            if response_started:
                raise

            body = b'{"detail":"Internal Server Error"}'
            await send_with_request_id({
                "type": "http.response.start",
                "status": 500,
                "headers": [
                    (b"content-type", b"application/json"),
                    (b"content-length", str(len(body)).encode("ascii")),
                ],
            })
            await send_with_request_id({
                "type": "http.response.body",
                "body": body,
                "more_body": False,
            })
        finally:
            duration = time.perf_counter() - started_at
            route = scope.get("route")
            route_path = getattr(route, "path", "unmatched")

            if scope.get("path") != "/metrics":
                HTTP_REQUESTS.labels(
                    method=method,
                    path=route_path,
                    status_code=str(status_code),
                ).inc()
                HTTP_REQUEST_DURATION.labels(
                    method=method,
                    path=route_path,
                ).observe(duration)

            log_level = (
                logging.ERROR if status_code >= 500
                else logging.WARNING if status_code >= 400
                else logging.INFO
            )
            log_fields = {
                "request_id": request_id,
                "method": method,
                "route": route_path,
                "status_code": status_code,
                "duration_ms": round(duration * 1000, 3),
            }
            if error_type is not None:
                log_fields["error_type"] = error_type

            logger.log(
                log_level,
                "http_request_failed" if status_code >= 400 else "http_request_completed",
                extra=log_fields,
            )
