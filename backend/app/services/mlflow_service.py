import mlflow
import os
import logging

logger = logging.getLogger("mlflow-service")

class MLflowService:
    def __init__(self):
        self.tracking_uri = os.getenv("MLFLOW_TRACKING_URI", "http://localhost:5000")
        mlflow.set_tracking_uri(self.tracking_uri)
        self.experiment_name = "change-intelligence-observability"
        self._init_experiment()

    def _init_experiment(self):
        try:
            mlflow.set_experiment(self.experiment_name)
        except Exception as e:
            logger.warning(f"Could not connect to MLflow Tracking Server at {self.tracking_uri}: {e}. MLflow logging will be bypassed.")

    def log_run(self, run_name: str, params: dict, metrics: dict, tags: dict = None, model = None, model_name: str = None):
        """Logs metrics, parameters, and models to MLflow."""
        try:
            # Check if MLflow is reachable
            mlflow.set_experiment(self.experiment_name)
            with mlflow.start_run(run_name=run_name) as run:
                mlflow.log_params(params)
                mlflow.log_metrics(metrics)
                if tags:
                    mlflow.set_tags(tags)
                if model and model_name:
                    mlflow.sklearn.log_model(model, artifact_path=model_name, registered_model_name=model_name)
                return run.info.run_id
        except Exception as e:
            logger.error(f"Error logging to MLflow: {e}")
            return None

    def get_runs_history(self):
        """Fetches history of runs for visualization."""
        try:
            experiment = mlflow.get_experiment_by_name(self.experiment_name)
            if not experiment:
                return []
            runs = mlflow.search_runs(experiment_ids=[experiment.experiment_id])
            if runs.empty:
                return []
            
            # Format and select key columns for UI
            formatted_runs = []
            for _, run in runs.iterrows():
                formatted_runs.append({
                    "run_id": run.get("run_id", ""),
                    "run_name": run.get("tags.mlflow.runName", "Unnamed Run"),
                    "status": run.get("status", "FINISHED"),
                    "start_time": str(run.get("start_time", "")),
                    "metrics": {
                        "accuracy": run.get("metrics.accuracy", 0.0) or run.get("metrics.contamination_detected", 0.0),
                        "contamination": run.get("metrics.contamination_rate", 0.05)
                    },
                    "params": {
                        "model_type": run.get("params.model_type", "IsolationForest"),
                        "n_estimators": run.get("params.n_estimators", "100")
                    }
                })
            return formatted_runs
        except Exception as e:
            logger.warning(f"Failed to fetch MLflow run history: {e}")
            return []

mlflow_service = MLflowService()
