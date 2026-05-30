from fastapi import APIRouter
from app.services.monitoring_service import monitoring_service

router = APIRouter()

@router.get("/api/v1/logs")
async def get_logs():
    return {
        "logs": monitoring_service.get_mock_logs()
    }
