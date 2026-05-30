from fastapi import APIRouter
from app.monitoring.prometheus import get_prometheus_metrics
from app.services.monitoring_service import monitoring_service

router = APIRouter()

@router.get("/metrics")
def get_raw_metrics():
    return get_prometheus_metrics()

@router.get("/api/v1/metrics/summary")
async def get_metrics_summary():
    return monitoring_service.get_realtime_metrics()

@router.get("/api/v1/metrics/history")
async def get_metrics_history():
    return monitoring_service.get_historical_metrics()
