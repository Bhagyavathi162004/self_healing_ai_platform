from app.services.llm_service import llm_service
from app.services.monitoring_service import monitoring_service

class AIAssistantService:
    def get_incident_summary(self, alerts: list) -> str:
        """Summarizes currently firing alerts and recommends remediation steps."""
        alert_text = "\n".join([f"- {a['title']} on {a['service']} (Severity: {a['severity']}): {a['description']}" for a in alerts])
        prompt = (
            f"The following cluster alerts are firing:\n{alert_text}\n\n"
            f"Provide an executive summary of this incident, identify likely root causes, and propose recovery actions."
        )
        sys_instruction = "You are a senior site reliability engineer resolving complex Kubernetes cluster crashes."
        return llm_service.generate_content(prompt, sys_instruction)

    def get_deployment_insights(self, deployment: dict, metrics_delta: dict) -> str:
        """Explains the impact of a github deployment release commit."""
        prompt = (
            f"A git release was pushed to repository '{deployment.get('repo')}' with commit '{deployment.get('commit')}' at {deployment.get('timestamp')}.\n"
            f"Observed resource shifts: CPU Drift: {metrics_delta.get('cpu_drift')}%, Memory Drift: {metrics_delta.get('memory_drift')}%.\n\n"
            f"Provide an impact explanation correlating this deploy to metrics fluctuations, estimating risk."
        )
        sys_instruction = "You are a senior release manager and DevOps observability engineer."
        return llm_service.generate_content(prompt, sys_instruction)

    def chat_ops_assistant(self, user_message: str) -> str:
        """Processes natural language questions from operators."""
        realtime = monitoring_service.get_realtime_metrics()
        sys_context = (
            f"Cluster Context: CPU: {realtime['cpu_usage']}%, RAM: {realtime['memory_usage']}%, Disk: {realtime['disk_usage']}%.\n"
            f"Containers: " + ", ".join([f"{c['name']} ({c['status']})" for c in realtime['containers']])
        )
        
        prompt = f"{sys_context}\n\nOperator asks: {user_message}\n\nFormulate a helpful SRE response."
        sys_instruction = "You are ChangeIntel's AI Ops Assistant, an interactive chatbot inside the observability console."
        return llm_service.generate_content(prompt, sys_instruction)

ai_assistant_service = AIAssistantService()
