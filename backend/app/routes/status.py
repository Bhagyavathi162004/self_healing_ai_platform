from fastapi import APIRouter
from app.services.monitoring_service import monitoring_service

router = APIRouter()

@router.get("/api/v1/status")
async def get_status():
    realtime = monitoring_service.get_realtime_metrics()
    alerts = monitoring_service.get_mock_alerts()
    
    firing_alerts = [a for a in alerts if a["status"] == "firing"]
    degraded_containers = [c for c in realtime["containers"] if c["status"] == "degraded"]
    
    system_status = "operational"
    if any(a["severity"] == "CRITICAL" for a in firing_alerts) or len(degraded_containers) > 1:
        system_status = "critical"
    elif len(firing_alerts) > 0 or len(degraded_containers) > 0:
        system_status = "degraded"
        
    return {
        "status": system_status,
        "containers": realtime["containers"],
        "alerts": alerts,
        "metrics_summary": {
            "cpu_usage": realtime["cpu_usage"],
            "memory_usage": realtime["memory_usage"],
            "disk_usage": realtime["disk_usage"]
        }
    }
