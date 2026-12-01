from fastapi import FastAPI
from pydantic import BaseModel
from app.db.qdrant import create_client, ensure_collection, qdrant_ready

API_PREFIX = "/api/python"

app = FastAPI(
    title="Helo Python API",
    version="0.1.0",
    docs_url=f"{API_PREFIX}/docs",
    openapi_url=f"{API_PREFIX}/openapi.json",
    redoc_url=None,
)


class HealthResponse(BaseModel):
    status: str
    qdrant: str = "not_configured"


@app.get(f"{API_PREFIX}/health", response_model=HealthResponse, tags=["Health"])
async def health() -> HealthResponse:
    try:
        client = create_client()
        ensure_collection(client)
        return HealthResponse(status="ok", qdrant="ok" if qdrant_ready(client) else "unavailable")
    except Exception:
        # Liveness remains useful while Qdrant is starting or intentionally disabled.
        return HealthResponse(status="ok", qdrant="unavailable")
