import os
import httpx
import logging

logger = logging.getLogger("remediation-service")

class RemediationService:
    def __init__(self):
        self.discord_webhook = os.getenv("DISCORD_WEBHOOK_URL")

    async def send_discord_alert(self, title: str, description: str, severity: str, action_taken: str = None) -> bool:
        logger.info(f"Dispatching alert to Discord webhook: {title}")
        
        color = 15158332 if severity == "CRITICAL" else 15105570
        embed = {
            "title": f"🛡️ ChangeIntel Incident Notification ({severity})",
            "description": description,
            "color": color,
            "fields": [
                {"name": "Trigger Incident", "value": title, "inline": True}
            ]
        }
        if action_taken:
            embed["fields"].append({"name": "Autonomous Remediation", "value": action_taken, "inline": False})
            
        payload = {"embeds": [embed]}

        if self.discord_webhook:
            try:
                async with httpx.AsyncClient() as client:
                    res = await client.post(self.discord_webhook, json=payload, timeout=5)
                    return res.status_code == 204
            except Exception as e:
                logger.error(f"Failed to post to Discord webhook: {e}")
                return False
                
        logger.info(f"[MOCK ALERTS] Sending Discord webhook successfully: {payload}")
        return True

    def send_email_alert(self, recipient: str, subject: str, message: str) -> bool:
        logger.info(f"[MOCK ALERTS] Email sent to {recipient} with subject '{subject}': {message}")
        return True

remediation_service = RemediationService()
