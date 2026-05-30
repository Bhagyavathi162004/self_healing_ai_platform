import random
import time
from datetime import datetime, timedelta

class MonitoringService:
    def __init__(self):
        self.services = ["auth-service", "payment-service", "order-service", "inventory-service", "database-primary"]
        
    def get_realtime_metrics(self):
        """Returns current resource usage for system components."""
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "cpu_usage": round(random.uniform(20.0, 75.0), 2),
            "memory_usage": round(random.uniform(45.0, 80.0), 2),
            "disk_usage": round(random.uniform(50.0, 55.0), 2),
            "network_in": round(random.uniform(10.0, 150.0), 2), # MB/s
            "network_out": round(random.uniform(15.0, 200.0), 2), # MB/s
            "containers": [
                {
                    "name": s,
                    "status": "running" if s != "inventory-service" or random.random() > 0.05 else "degraded",
                    "cpu_usage": round(random.uniform(5.0, 25.0), 2),
                    "memory_usage": round(random.uniform(100.0, 450.0), 1), # MB
                    "uptime": "5d 12h"
                } for s in self.services
            ]
        }
        
    def get_historical_metrics(self):
        """Returns time series mock metrics for charts."""
        data = []
        now = datetime.utcnow()
        for i in range(12, 0, -1):
            t = now - timedelta(minutes=i * 5)
            data.append({
                "time": t.strftime("%H:%M"),
                "cpu": round(random.uniform(30.0, 70.0), 2),
                "memory": round(random.uniform(50.0, 75.0), 2),
                "disk": 52.3,
                "network": round(random.uniform(50.0, 180.0), 1)
            })
        return data

    def get_mock_logs(self):
        """Returns list of simulated logs."""
        levels = ["INFO", "WARNING", "ERROR"]
        log_templates = {
            "INFO": [
                "Connection established to database-primary pool successfully.",
                "HTTP GET /api/v1/auth - 200 OK",
                "Periodic backup job completed successfully.",
                "Service discovery synchronized: 5 instances online.",
                "Garbage collection executed. Reclaimed 142MB memory."
            ],
            "WARNING": [
                "API request latency exceeded 500ms threshold on /payment/checkout",
                "Disk capacity reaching 85% on database volume.",
                "Connection pool pool-auth approaching maximum limits (82% active).",
                "High context switching rates observed on CPU Core #3."
            ],
            "ERROR": [
                "Database transaction lock wait timeout exceeded; retrying...",
                "Connection lost to inventory-service. Initiating failover lookup.",
                "Failed to write log stream to Loki endpoint - socket timeout.",
                "OutOfMemory exception risk: order-service heap usage at 96%."
            ]
        }
        
        logs = []
        now = datetime.utcnow()
        for i in range(25):
            lvl = random.choices(levels, weights=[0.7, 0.2, 0.1])[0]
            msg = random.choice(log_templates[lvl])
            t = now - timedelta(seconds=i * 15 + random.randint(0, 10))
            logs.append({
                "timestamp": t.isoformat(),
                "service": random.choice(self.services),
                "level": lvl,
                "message": msg
            })
        return sorted(logs, key=lambda x: x["timestamp"], reverse=True)

    def get_mock_alerts(self):
        """Returns mocked active and historically resolved alerts."""
        return [
            {
                "id": "alert-001",
                "title": "High Memory Usage",
                "severity": "CRITICAL",
                "service": "database-primary",
                "status": "firing",
                "time_triggered": (datetime.utcnow() - timedelta(minutes=45)).isoformat(),
                "description": "Memory usage exceeded critical threshold (80%) and is currently at 89.2%."
            },
            {
                "id": "alert-002",
                "title": "Service Degradation",
                "severity": "WARNING",
                "service": "inventory-service",
                "status": "firing",
                "time_triggered": (datetime.utcnow() - timedelta(minutes=10)).isoformat(),
                "description": "Health probe failing. Response latency average is 2300ms."
            },
            {
                "id": "alert-003",
                "title": "High API Latency",
                "severity": "WARNING",
                "service": "payment-service",
                "status": "resolved",
                "time_triggered": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
                "time_resolved": (datetime.utcnow() - timedelta(hours=1, minutes=45)).isoformat(),
                "description": "API request latency on /checkout exceeded 1000ms threshold."
            }
        ]

monitoring_service = MonitoringService()
