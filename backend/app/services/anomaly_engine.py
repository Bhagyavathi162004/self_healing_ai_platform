import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
import random
from datetime import datetime

class AnomalyEngine:
    def __init__(self):
        self.model = None
        self.contamination = 0.05
        self.n_estimators = 100
        self.is_trained = False
        
    def generate_training_data(self, samples=200):
        np.random.seed(42)
        cpu = np.random.normal(45, 8, samples)
        memory = np.random.normal(60, 5, samples)
        net_in = np.random.normal(50, 15, samples)
        net_out = np.random.normal(70, 20, samples)
        
        # Inject outliers
        for idx in random.sample(range(samples), int(samples * self.contamination)):
            cpu[idx] = random.choice([88.2, 92.5, 96.0])
            memory[idx] = random.choice([89.5, 93.0, 95.8])
            net_in[idx] = random.choice([350.0, 480.0])
            net_out[idx] = random.choice([400.0, 550.0])
            
        data = pd.DataFrame({
            "cpu_usage": cpu,
            "memory_usage": memory,
            "network_in": net_in,
            "network_out": net_out
        })
        return data

    def train_model(self):
        try:
            data = self.generate_training_data()
            self.model = IsolationForest(
                n_estimators=self.n_estimators,
                contamination=self.contamination,
                random_state=42
            )
            self.model.fit(data)
            self.is_trained = True
            return True
        except Exception as e:
            print(f"Error training IsolationForest model: {e}")
            return False

    def detect(self, metrics: dict):
        if not self.is_trained:
            self.train_model()
            
        vector = pd.DataFrame([{
            "cpu_usage": metrics.get("cpu_usage", 50.0),
            "memory_usage": metrics.get("memory_usage", 60.0),
            "network_in": metrics.get("network_in", 50.0),
            "network_out": metrics.get("network_out", 70.0)
        }])
        
        prediction = self.model.predict(vector)[0]
        decision_score = self.model.decision_function(vector)[0]
        
        # Normalize decision boundary score to [0, 100]
        if decision_score >= 0:
            anomaly_score = max(0.0, round((1.0 - (decision_score / 0.5)) * 30, 2))
        else:
            anomaly_score = min(100.0, round(30 + (abs(decision_score) / 0.5) * 70, 2))

        is_anomaly = bool(prediction == -1)
        
        return {
            "is_anomaly": is_anomaly,
            "anomaly_score": anomaly_score,
            "decision_score": float(decision_score),
            "timestamp": datetime.utcnow().isoformat()
        }

anomaly_engine = AnomalyEngine()
