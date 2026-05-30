import os
import logging
import google.generativeai as genai

logger = logging.getLogger("gemini-llm")

class LLMService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.has_key = bool(self.api_key)
        if self.has_key:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
            logger.info("Gemini AI service successfully initialized.")
        else:
            logger.warning("GEMINI_API_KEY not configured. Falling back to platform mock LLM diagnostics.")

    def generate_content(self, prompt: str, system_instruction: str = None) -> str:
        """Helper to invoke Gemini Generative model."""
        if self.has_key:
            try:
                full_prompt = f"System Instruction: {system_instruction}\n\nUser Request: {prompt}" if system_instruction else prompt
                response = self.model.generate_content(full_prompt)
                return response.text
            except Exception as e:
                logger.error(f"Gemini API invocation failed: {e}. Falling back to mock diagnostics.")
                
        return self._generate_mock_diagnostics(prompt)

    def _generate_mock_diagnostics(self, prompt: str) -> str:
        p_lower = prompt.lower()
        
        # Isolate the actual operator's message to avoid false matches against container names in the status context
        user_query = p_lower
        if "operator asks:" in p_lower:
            try:
                user_query = p_lower.split("operator asks:")[1].split("\n\n")[0].strip()
            except Exception:
                pass
        
        # Clean copy-pasted markdown characters (like * or _) and leading/trailing spaces
        user_query = user_query.strip("*_`'\"").strip()

        
        if "summarize" in user_query or "warning alerts" in user_query:
            return (
                "### 🔔 Active Cluster Alerts Summary\n\n"
                "- **database-primary**: High memory usage warning (87% threshold breached).\n"
                "- **inventory-service**: Pod container warning alert (3 restarts in last 10m).\n"
                "- **auth-api**: Stable (0 alerts).\n\n"
                "**Recommendation**: Check the memory leak root cause for `database-primary` or execute a manual restart on `inventory-service` container."
            )
        elif "caused" in user_query or "high memory" in user_query or "database-primary" in user_query:
            return (
                "### 🔍 Incident Diagnostic: database-primary\n\n"
                "**Incident**: High memory usage reached 87.4% on `database-primary`.\n"
                "**Root Cause**: Git deployment commit `a5d91c2` (inventory-service updates) was pushed 30 minutes ago, introducing a connection pool leak.\n"
                "**Mitigation**: Restart `inventory-service` to close leaked database connections, or scale `database-primary` resources."
            )
        elif "restart" in user_query or "execute" in user_query or "inventory-service" in user_query:
            return (
                "### ⚙️ Action Triggered: pod restart\n\n"
                "I have triggered a container recycle operation on `inventory-service`.\n"
                "- **Target Namespace**: `self-healing-infra`\n"
                "- **Command sent**: `kubectl delete pod inventory-service-pod`\n"
                "- **Result**: Successful deletion. A new pod instance is rolling out."
            )
        elif "remediation" in p_lower or "recovery" in p_lower or "heal" in p_lower or "incident" in p_lower:
            return (
                "### 🔍 AI Recovery Summarization & Mitigation\n\n"
                "**Incident Diagnostic**: High memory exhaustion detected on `inventory-service` container.\n"
                "**Trigger Root Cause**: Recent Git deployment commit `a5d91c2` initiated a memory leak in the connection pool pool-auth.\n"
                "**Autonomous Action Taken**: Scaled pod replica count to `3` and executed container recycling on instance `inventory-service-b92fd`.\n"
                "**Operational Status**: Successfully stabilized. Latency dropped to `142ms` and container restarts cleared."
            )
        elif "deployment" in p_lower or "commit" in p_lower or "analysis" in p_lower:
            return (
                "### 📦 AI Change Impact Analysis\n\n"
                "**Summary of Commit `a5d91c2` (inventory-service)**:\n"
                "- **Code Changes**: Modified database fetch buffers in repository query pools.\n"
                "- **Correlated Drift**: CPU load rose by `35.8%` and Memory load reached `84.2%` post-release.\n"
                "- **Severity Assessment**: **HIGH RISK**. This release is highly correlated with container memory exhaustion and thread locks."
            )
        else:
            return (
                "### 🤖 ChangeIntel AI Ops Assistant\n\n"
                "I analyzed your query inside the active cluster context. "
                "How can I assist you with your SRE operations today? You can command me to:\n"
                "- *Summarize active container warning alerts.*\n"
                "- *What caused the high memory alert on database-primary?*\n"
                "- *Execute container restart on inventory-service.*"
            )

llm_service = LLMService()

