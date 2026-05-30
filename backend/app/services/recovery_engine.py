from datetime import datetime, timedelta
import random
from app.services.kubernetes_controller import kubernetes_controller
from app.services.remediation_service import remediation_service
from app.services.ai_assistant_service import ai_assistant_service

class RecoveryEngine:
    def __init__(self):
        # Prepopulate with history items
        self.history = [
            {
                "id": "rec-201",
                "timestamp": (datetime.utcnow() - timedelta(hours=2)).isoformat(),
                "service": "database-primary",
                "trigger": "Memory usage > 80% (firing)",
                "action": "Restarted container pod",
                "status": "success",
                "explanation": "Restart cleared memory leakage buffers."
            },
            {
                "id": "rec-202",
                "timestamp": (datetime.utcnow() - timedelta(minutes=30)).isoformat(),
                "service": "inventory-service",
                "trigger": "Service degraded / health failing",
                "action": "Scaled replica count to 3",
                "status": "success",
                "explanation": "Scaled replicas to redistribute database connections."
            }
        ]

    async def execute_autonomous_healing(self, service: str, trigger_event: str, action: str) -> dict:
        rec_id = f"rec-{random.randint(203, 999)}"
        timestamp = datetime.utcnow().isoformat()
        
        status = "success"
        if "restart" in action.lower():
            res = kubernetes_controller.restart_pod(f"{service}-pod-abc12")
            if not res: status = "failed"
        elif "scale" in action.lower():
            res = kubernetes_controller.scale_deployment(service, replicas=3)
            if not res: status = "failed"

        explanation = ai_assistant_service.chat_ops_assistant(
            f"Explain why we executed autonomous self-healing: '{action}' on service '{service}' due to trigger '{trigger_event}'"
        )
        
        record = {
            "id": rec_id,
            "timestamp": timestamp,
            "service": service,
            "trigger": trigger_event,
            "action": action,
            "status": status,
            "explanation": explanation
        }
        self.history.insert(0, record)

        await remediation_service.send_discord_alert(
            title=trigger_event,
            description=f"ChangeIntel executed autonomous healing on {service}.",
            severity="WARNING" if "scale" in action.lower() else "CRITICAL",
            action_taken=f"Action: {action}. Status: {status}\nExplanation: {explanation}"
        )
        
        remediation_service.send_email_alert(
            recipient="sre-team@company.internal",
            subject=f"Autonomous Remediation: {service} ({status})",
            message=f"Remediation action '{action}' completed for trigger '{trigger_event}'.\n\nAI Diagnostic: {explanation}"
        )

        return record

    def get_history(self) -> list:
        return self.history

recovery_engine = RecoveryEngine()
