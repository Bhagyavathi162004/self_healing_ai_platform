from datetime import datetime, timedelta
import random
from app.services.anomaly_engine import anomaly_engine
from app.services.forecasting_engine import forecasting_engine
from app.services.drift_detector import drift_detector
from app.services.deployment_impact_engine import deployment_impact_engine
from app.services.mlflow_service import mlflow_service
from app.services.monitoring_service import monitoring_service

class ModelService:
    def __init__(self):
        self.anomaly_history = []
        self._init_history()
        
    def _init_history(self):
        now = datetime.utcnow()
        np_rand = random.Random(42)
        for i in range(30):
            t = now - timedelta(minutes=i * 20)
            score = np_rand.uniform(5.0, 25.0)
            if i in [3, 10, 18]:
                score = np_rand.uniform(70.0, 95.0)
            self.anomaly_history.append({
                "timestamp": t.isoformat(),
                "is_anomaly": score > 50.0,
                "anomaly_score": round(score, 2),
                "decision_score": round((50.0 - score) / 100.0, 4)
            })

    def run_detection_pipeline(self) -> dict:
        realtime = monitoring_service.get_realtime_metrics()
        detection = anomaly_engine.detect(realtime)
        
        self.anomaly_history.insert(0, detection)
        if len(self.anomaly_history) > 100:
            self.anomaly_history.pop()

        mlflow_service.log_run(
            run_name=f"anomaly_evaluation_{datetime.utcnow().strftime('%H%M%S')}",
            params={
                "model_type": "IsolationForest",
                "contamination": str(anomaly_engine.contamination),
                "n_estimators": str(anomaly_engine.n_estimators)
            },
            metrics={
                "anomaly_score": detection["anomaly_score"],
                "decision_score": detection["decision_score"],
                "cpu_usage": realtime["cpu_usage"],
                "memory_usage": realtime["memory_usage"]
            }
        )
        
        return detection

    def get_health_score(self) -> dict:
        realtime = monitoring_service.get_realtime_metrics()
        latest_detection = self.anomaly_history[0] if self.anomaly_history else {"anomaly_score": 10.0}
        anomaly_score = latest_detection["anomaly_score"]
        
        penalty = (anomaly_score * 0.4) + (realtime["cpu_usage"] * 0.15) + (realtime["memory_usage"] * 0.15)
        health = max(0.0, min(100.0, 100.0 - penalty))
        
        return {
            "health_score": round(health, 2),
            "cpu_status": "warning" if realtime["cpu_usage"] > 80.0 else "ok",
            "memory_status": "warning" if realtime["memory_usage"] > 85.0 else "ok",
            "anomaly_factor": round(anomaly_score, 2),
            "timestamp": datetime.utcnow().isoformat()
        }

    def predict_future_failure(self) -> dict:
        history_metrics = monitoring_service.get_historical_metrics()
        cpu_hist = [pt["cpu"] for pt in history_metrics]
        mem_hist = [pt["memory"] for pt in history_metrics]
        
        cpu_forecast = forecasting_engine.forecast_metric(cpu_hist, steps=6)
        mem_forecast = forecasting_engine.forecast_metric(mem_hist, steps=6)
        
        failure_probability = max(cpu_forecast["breach_probability"], mem_forecast["breach_probability"])
        
        return {
            "cpu_forecast": cpu_forecast,
            "memory_forecast": mem_forecast,
            "failure_probability": failure_probability,
            "forecast_horizon_minutes": 30,
            "timestamp": datetime.utcnow().isoformat()
        }

    def evaluate_drift(self) -> dict:
        np_random = random.Random(42)
        baseline_cpu = [np_random.normal(48.0, 5.0) for _ in range(50)]
        
        history_metrics = monitoring_service.get_historical_metrics()
        current_cpu = [pt["cpu"] for pt in history_metrics]
        
        drift_results = drift_detector.detect_drift(baseline_cpu, current_cpu)
        
        mlflow_service.log_run(
            run_name="drift_detection_run",
            params={"statistical_test": "Kolmogorov-Smirnov"},
            metrics={
                "p_value": drift_results["p_value"],
                "drift_magnitude": drift_results["drift_magnitude"]
            }
        )
        
        return drift_results

    def get_deployment_impact_status(self) -> list:
        return deployment_impact_engine.get_correlations(self.anomaly_history[:20])

model_service = ModelService()
