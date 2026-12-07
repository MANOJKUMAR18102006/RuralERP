from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
def health_check():
    return {
        "success": True,
        "service": "ruralerp-ai-service",
        "status": "healthy",
    }
