"""Small endpoints used to check the API connection."""

from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["status"])


@router.get("/health")
def health():
    return {"status": "healthy", "service": "CyberSentry AI API"}

