from fastapi import APIRouter, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest

from metrics import PROMETHEUS_REGISTRY


router = APIRouter()


@router.get("/metrics", include_in_schema=False)
def metrics():
    return Response(
        content=generate_latest(PROMETHEUS_REGISTRY),
        headers={"Content-Type": CONTENT_TYPE_LATEST},
    )
