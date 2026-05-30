from fastapi import APIRouter
from app.services.model_service import model_service
from app.services.mlflow_service import mlflow_service

router = APIRouter()

@router.get("/api/v1/ml/detect-anomaly")
async def detect_anomaly():
    return model_service.run_detection_pipeline()

@router.get("/api/v1/ml/health-score")
async def get_health_score():
    return model_service.get_health_score()

@router.get("/api/v1/ml/predict-failure")
async def predict_failure():
    return model_service.predict_future_failure()

@router.get("/api/v1/ml/deployment-impact")
async def get_deployment_impact():
    return {
        "correlations": model_service.get_deployment_impact_status()
    }

@router.get("/api/v1/ml/drift-status")
async def get_drift_status():
    return model_service.evaluate_drift()

from pydantic import BaseModel
import random

class DeploymentPayload(BaseModel):
    repo: str
    commit: str

@router.get("/api/v1/ml/model-metrics")
async def get_model_metrics():
    return {
        "runs": mlflow_service.get_runs_history()
    }

@router.post("/api/v1/ml/deploy")
async def simulate_deployment(payload: DeploymentPayload):
    from app.services.deployment_impact_engine import deployment_impact_engine
    new_dep = deployment_impact_engine.register_deployment(
        repo=payload.repo,
        commit=payload.commit
    )
    # 35% chance of critical deployment impact
    if random.random() < 0.35:
        deployment_impact_engine.evaluate_impact(
            deployment_id=new_dep["id"],
            anomalies_in_window=random.randint(2, 4),
            cpu_drift=random.uniform(25.0, 50.0),
            memory_drift=random.uniform(20.0, 45.0)
        )
    else:
        deployment_impact_engine.evaluate_impact(
            deployment_id=new_dep["id"],
            anomalies_in_window=0,
            cpu_drift=random.uniform(-5.0, 5.0),
            memory_drift=random.uniform(-3.0, 3.0)
        )
    return {"status": "success", "deployment": new_dep}
