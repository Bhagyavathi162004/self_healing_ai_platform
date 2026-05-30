from datetime import datetime, timedelta
import random

class DeploymentImpactEngine:
    def __init__(self):
        # Prepopulate with mock deployments
        self.deployments = [
            {
                "id": "dep-101",
                "repo": "auth-service",
                "commit": "8f3a91b",
                "timestamp": (datetime.utcnow() - timedelta(hours=3)).isoformat(),
                "environment": "production",
                "status": "success",
                "impact_score": 12.5,
                "anomalies_triggered": 0,
                "metric_shift_cpu": 2.4
            },
            {
                "id": "dep-102",
                "repo": "inventory-service",
                "commit": "a5d91c2",
                "timestamp": (datetime.utcnow() - timedelta(minutes=45)).isoformat(),
                "environment": "production",
                "status": "success",
                "impact_score": 78.4,
                "anomalies_triggered": 2,
                "metric_shift_cpu": 35.8
            },
            {
                "id": "dep-103",
                "repo": "payment-service",
                "commit": "fd23c91",
                "timestamp": (datetime.utcnow() - timedelta(hours=12)).isoformat(),
                "environment": "production",
                "status": "success",
                "impact_score": 8.0,
                "anomalies_triggered": 0,
                "metric_shift_cpu": -1.2
            }
        ]

    def register_deployment(self, repo: str, commit: str, environment: str = "production"):
        dep_id = f"dep-{random.randint(104, 999)}"
        new_dep = {
            "id": dep_id,
            "repo": repo,
            "commit": commit,
            "timestamp": datetime.utcnow().isoformat(),
            "environment": environment,
            "status": "success",
            "impact_score": 0.0,
            "anomalies_triggered": 0,
            "metric_shift_cpu": 0.0
        }
        self.deployments.insert(0, new_dep)
        return new_dep

    def evaluate_impact(self, deployment_id: str, anomalies_in_window: int, cpu_drift: float, memory_drift: float):
        for dep in self.deployments:
            if dep["id"] == deployment_id:
                impact = (anomalies_in_window * 30.0) + (max(0.0, cpu_drift) * 1.2) + (max(0.0, memory_drift) * 1.5)
                dep["impact_score"] = round(min(100.0, max(0.0, impact)), 2)
                dep["anomalies_triggered"] = anomalies_in_window
                dep["metric_shift_cpu"] = round(cpu_drift, 2)
                return dep
        return None

    def get_deployments(self):
        return self.deployments

    def get_correlations(self, historical_anomalies: list):
        correlations = []
        for dep in self.deployments:
            dep_time = datetime.fromisoformat(dep["timestamp"])
            matching_anomalies = []
            for anom in historical_anomalies:
                anom_time = datetime.fromisoformat(anom["timestamp"])
                diff = (anom_time - dep_time).total_seconds() / 60.0
                if 0 <= diff <= 30:
                    matching_anomalies.append(anom)
            
            correlations.append({
                "deployment": dep,
                "anomalies_count": len(matching_anomalies),
                "severity_index": sum(a["anomaly_score"] for a in matching_anomalies) / len(matching_anomalies) if matching_anomalies else 0.0,
                "anomalies": matching_anomalies
            })
        return correlations

deployment_impact_engine = DeploymentImpactEngine()
