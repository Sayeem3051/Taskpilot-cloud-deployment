import json
import logging
import os
import subprocess
import sys
import unittest
from uuid import UUID
from unittest.mock import patch

from sqlalchemy.exc import SQLAlchemyError
from prometheus_client import CONTENT_TYPE_LATEST

os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["SECRET_KEY"] = "unit-test-only-secret-key"
os.environ["ENVIRONMENT"] = "test"
os.environ["AUTO_CREATE_TABLES"] = "true"

from logging_config import JsonFormatter
from main import app
from routes.health import check_database_connection


@app.get("/_test/unhandled")
def unhandled_error():
    raise RuntimeError("test-only password and JWT must not appear in logs")


async def asgi_get(path: str, headers=None):
    sent_messages = []
    request_sent = False
    raw_headers = [(b"host", b"testserver")]
    raw_headers.extend((name.lower().encode(), value.encode()) for name, value in (headers or {}).items())

    async def receive():
        nonlocal request_sent
        if not request_sent:
            request_sent = True
            return {"type": "http.request", "body": b"", "more_body": False}
        return {"type": "http.disconnect"}

    async def send(message):
        sent_messages.append(message)

    scope = {
        "type": "http",
        "asgi": {"version": "3.0", "spec_version": "2.3"},
        "http_version": "1.1",
        "method": "GET",
        "scheme": "http",
        "path": path,
        "raw_path": path.encode("ascii"),
        "query_string": b"",
        "root_path": "",
        "headers": raw_headers,
        "client": ("testclient", 12345),
        "server": ("testserver", 80),
        "state": {},
    }

    await app(scope, receive, send)

    response_start = next(message for message in sent_messages if message["type"] == "http.response.start")
    response_body = b"".join(
        message.get("body", b"")
        for message in sent_messages
        if message["type"] == "http.response.body"
    )
    response_headers = {
        name.decode("latin-1").lower(): value.decode("latin-1")
        for name, value in response_start["headers"]
    }
    return response_start["status"], response_headers, response_body


class RecordCaptureHandler(logging.Handler):
    def __init__(self):
        super().__init__()
        self.records = []

    def emit(self, record):
        self.records.append(record)


class CloudReadinessTests(unittest.IsolatedAsyncioTestCase):
    async def test_liveness_and_readiness_statuses(self):
        status_code, _, body = await asgi_get("/health/live")
        self.assertEqual(status_code, 200)
        self.assertEqual(json.loads(body), {"status": "live"})

        with patch("routes.health.check_database_connection") as check_database:
            status_code, _, body = await asgi_get("/health/ready")
        self.assertEqual(status_code, 200)
        self.assertEqual(json.loads(body), {"status": "ready", "database": "available"})
        check_database.assert_called_once_with()

        with patch(
            "routes.health.check_database_connection",
            side_effect=SQLAlchemyError("test-only database error"),
        ):
            status_code, _, body = await asgi_get("/health/ready")
        self.assertEqual(status_code, 503)
        self.assertEqual(
            json.loads(body)["detail"],
            {"status": "not_ready", "database": "unavailable"},
        )

    async def test_request_ids_are_unique_and_present_on_error_responses(self):
        _, first_headers, _ = await asgi_get("/health/live", {"X-Request-ID": "client-value"})
        _, second_headers, _ = await asgi_get("/health/live")
        error_status, error_headers, _ = await asgi_get("/not-found")

        first_id = UUID(first_headers["x-request-id"])
        second_id = UUID(second_headers["x-request-id"])
        UUID(error_headers["x-request-id"])

        self.assertNotEqual(first_id, second_id)
        self.assertNotEqual(str(first_id), "client-value")
        self.assertEqual(error_status, 404)

    async def test_request_ids_and_safe_errors_are_in_json_logs(self):
        logger = logging.getLogger("taskpilot.http")
        capture = RecordCaptureHandler()
        logger.addHandler(capture)
        try:
            status_code, headers, body = await asgi_get("/_test/unhandled")
        finally:
            logger.removeHandler(capture)

        self.assertEqual(status_code, 500)
        self.assertEqual(json.loads(body), {"detail": "Internal Server Error"})
        self.assertEqual(len(capture.records), 1)

        formatted = JsonFormatter().format(capture.records[0])
        parsed = json.loads(formatted)
        self.assertEqual(parsed["request_id"], headers["x-request-id"])
        self.assertEqual(parsed["level"], "ERROR")
        self.assertEqual(parsed["error_type"], "RuntimeError")
        self.assertNotIn("test-only password", formatted)
        self.assertNotIn("JWT must not appear", formatted)

    async def test_metrics_include_request_counts_status_and_duration(self):
        await asgi_get("/health/live")
        status_code, headers, body = await asgi_get("/metrics")

        metrics_text = body.decode("utf-8")
        self.assertEqual(status_code, 200)
        self.assertEqual(headers["content-type"], CONTENT_TYPE_LATEST)
        self.assertIn(
            'http_requests_total{method="GET",path="/health/live",status_code="200"}',
            metrics_text,
        )
        self.assertIn(
            'http_request_duration_seconds_count{method="GET",path="/health/live"}',
            metrics_text,
        )
        self.assertNotIn('path="/metrics"', metrics_text)

    def test_json_formatter_uses_safe_structured_fields(self):
        record = logging.LogRecord(
            "taskpilot.test",
            logging.INFO,
            __file__,
            1,
            "safe_test_event",
            (),
            None,
        )
        record.request_id = "00000000-0000-0000-0000-000000000001"
        record.password = "test-only-password"
        record.jwt_token = "test-only-jwt"

        formatted = JsonFormatter().format(record)
        parsed = json.loads(formatted)

        self.assertIn("timestamp", parsed)
        self.assertEqual(parsed["level"], "INFO")
        self.assertEqual(parsed["event"], "safe_test_event")
        self.assertEqual(parsed["request_id"], record.request_id)
        self.assertNotIn("test-only-password", formatted)
        self.assertNotIn("test-only-jwt", formatted)

    def test_database_probe_uses_a_simple_readiness_query(self):
        with patch("routes.health.engine.connect") as connect:
            connection = connect.return_value.__enter__.return_value
            check_database_connection()

        connection.execute.assert_called_once()


class ProductionConfigurationTests(unittest.TestCase):
    def run_main_with_environment(self, **overrides):
        environment = os.environ.copy()
        environment.update(
            {
                "DATABASE_URL": "sqlite:///:memory:",
                "SECRET_KEY": "unit-test-only-secret-key",
                "ENVIRONMENT": "test",
                "AUTO_CREATE_TABLES": "true",
                **overrides,
            }
        )
        return subprocess.run(
            [sys.executable, "-c", "import main"],
            capture_output=True,
            check=False,
            cwd=os.path.dirname(os.path.dirname(__file__)),
            env=environment,
            text=True,
        )

    def test_production_rejects_automatic_table_creation(self):
        result = self.run_main_with_environment(
            ENVIRONMENT="production",
            AUTO_CREATE_TABLES="true",
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("AUTO_CREATE_TABLES must be disabled in production", result.stderr)

    def test_placeholder_jwt_secret_is_rejected(self):
        result = self.run_main_with_environment(
            ENVIRONMENT="production",
            AUTO_CREATE_TABLES="false",
            SECRET_KEY="replace-with-a-random-secret-at-least-32-characters",
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Set SECRET_KEY to a generated secret", result.stderr)
