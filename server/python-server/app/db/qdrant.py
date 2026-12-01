from __future__ import annotations

import os
from typing import Any

try:
    from qdrant_client import QdrantClient
    from qdrant_client.models import Distance, VectorParams
except ImportError:  # Offline unit tests can mock the SDK boundary.
    QdrantClient = None  # type: ignore[assignment]
    Distance = VectorParams = None  # type: ignore[assignment]

COLLECTION = os.getenv("QDRANT_COLLECTION", "helo_profiles")
VECTOR_SIZE = int(os.getenv("QDRANT_VECTOR_SIZE", "384"))


def create_client(url: str | None = None, api_key: str | None = None) -> Any:
    """Create a client without connecting; useful for dependency injection."""
    if QdrantClient is None:
        raise RuntimeError("qdrant-client is not installed")
    endpoint = url or os.getenv("QDRANT_URL", "http://localhost:6333")
    return QdrantClient(url=endpoint, api_key=api_key or os.getenv("QDRANT_API_KEY"))


def ensure_collection(client: Any, collection: str = COLLECTION) -> bool:
    """Create the profile collection exactly once and report whether it was new."""
    names = {item.name for item in client.get_collections().collections}
    if collection in names:
        return False
    if VectorParams is None or Distance is None:
        raise RuntimeError("qdrant-client is required to create collections")
    client.create_collection(
        collection_name=collection,
        vectors_config=VectorParams(size=VECTOR_SIZE, distance=Distance.COSINE),
    )
    return True


def qdrant_ready(client: Any) -> bool:
    """Return true only when the SDK can reach Qdrant."""
    try:
        client.get_collections()
        return True
    except Exception:
        return False
