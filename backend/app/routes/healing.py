from fastapi import APIRouter
from pydantic import BaseModel
from app.services.recovery_engine import recovery_engine

router = APIRouter()

class HealPayload(BaseModel):
    service: str
    trigger_event: str
    action: str

class RestartPayload(BaseModel):
    pod_name: str
    namespace: str = "self-healing-infra"

class ScalePayload(BaseModel):
    deployment_name: str
    replicas: int
    namespace: str = "self-healing-infra"

@router.post("/api/v1/heal")
async def trigger_healing(payload: HealPayload):
    record = await recovery_engine.execute_autonomous_healing(
        service=payload.service,
        trigger_event=payload.trigger_event,
        action=payload.action
    )
    return {"status": "success", "recovery_event": record}

@router.post("/api/v1/restart-pod")
async def restart_pod(payload: RestartPayload):
    from app.services.kubernetes_controller import kubernetes_controller
    res = kubernetes_controller.restart_pod(payload.pod_name, payload.namespace)
    await recovery_engine.execute_autonomous_healing(
        service=payload.pod_name.split("-pod")[0],
        trigger_event="Manual Operator Request",
        action=f"Restarted pod '{payload.pod_name}'"
    )
    return {"status": "success" if res else "failed"}

@router.post("/api/v1/scale")
async def scale_deployment(payload: ScalePayload):
    from app.services.kubernetes_controller import kubernetes_controller
    res = kubernetes_controller.scale_deployment(payload.deployment_name, payload.replicas, payload.namespace)
    await recovery_engine.execute_autonomous_healing(
        service=payload.deployment_name,
        trigger_event="Manual Operator Request",
        action=f"Scaled replicas to {payload.replicas}"
    )
    return {"status": "success" if res else "failed"}

@router.get("/api/v1/recovery-history")
async def get_recovery_history():
    return {
        "history": recovery_engine.get_history()
    }
