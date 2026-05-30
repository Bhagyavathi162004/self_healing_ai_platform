from fastapi import APIRouter
from pydantic import BaseModel
from app.services.ai_assistant_service import ai_assistant_service

router = APIRouter()

class ChatPayload(BaseModel):
    message: str

class AnalysisPayload(BaseModel):
    repo: str
    commit: str
    cpu_drift: float
    memory_drift: float

@router.get("/api/v1/summarize-incident")
async def summarize_incident():
    from app.services.monitoring_service import monitoring_service
    alerts = monitoring_service.get_mock_alerts()
    firing_alerts = [a for a in alerts if a["status"] == "firing"]
    summary = ai_assistant_service.get_incident_summary(firing_alerts)
    return {"summary": summary}

@router.get("/api/v1/ai-insights")
async def get_ai_insights():
    from app.services.monitoring_service import monitoring_service
    alerts = monitoring_service.get_mock_alerts()
    firing_alerts = [a for a in alerts if a["status"] == "firing"]
    insights = ai_assistant_service.get_incident_summary(firing_alerts)
    return {"insights": insights}

@router.post("/api/v1/ask-ai")
async def ask_ai(payload: ChatPayload):
    response = ai_assistant_service.chat_ops_assistant(payload.message)
    return {"response": response}

@router.post("/api/v1/deployment-analysis")
async def analyze_deployment(payload: AnalysisPayload):
    insights = ai_assistant_service.get_deployment_insights(
        deployment={"repo": payload.repo, "commit": payload.commit, "timestamp": "now"},
        metrics_delta={"cpu_drift": payload.cpu_drift, "memory_drift": payload.memory_drift}
    )
    return {"insights": insights}
