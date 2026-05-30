from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
from fastapi import Response

# Request Counter
REQUEST_COUNT = Counter(
    "http_requests_total",
    "Total number of HTTP requests processed",
    ["method", "endpoint", "http_status"]
)

# Request Latency Histogram
REQUEST_LATENCY = Histogram(
    "http_request_duration_seconds",
    "HTTP request latency in seconds",
    ["method", "endpoint"]
)

# Simulated Self-Healing metrics
SELF_HEALING_TRIGGERS = Counter(
    "self_healing_triggers_total",
    "Total self-healing events triggered",
    ["service", "remediation_action"]
)

# Mock anomalies detected
ANOMALIES_DETECTED = Counter(
    "anomalies_detected_total",
    "Total anomalies detected by the telemetry engine",
    ["service", "metric_type"]
)

def get_prometheus_metrics():
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
