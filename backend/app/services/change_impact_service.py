import logging
import random
from datetime import datetime
from app.utils.db import get_db_connection
from app.services.anomaly_engine import anomaly_engine
from app.services.llm_service import llm_service
from app.services.deployment_tracker import deployment_tracker

logger = logging.getLogger("change-impact-service")

class ChangeImpactService:
    def calculate_commit_risk_score(self, additions: int, deletions: int, files: list) -> float:
        """Calculates a code changes commit risk score between 5.0 and 100.0."""
        # Baseline from line count changes
        total_changes = additions + deletions
        risk = min(40.0, total_changes * 0.1)
        
        # High risk file patterns
        high_risk_extensions = [".yaml", ".yml", ".json", "db", "sql", "connection", "query", "config", "session", "requirements.txt"]
        for f in files:
            filename = f.get("filename", "").lower()
            if any(ext in filename for ext in high_risk_extensions):
                risk += 15.0  # Increment risk score for sensitive files
                
        # Caps
        return min(100.0, max(5.0, round(risk, 1)))

    def calculate_anomaly_likelihood(self, commit_risk: float, current_health_score: float) -> float:
        """Estimates the probability (0-100%) that this commit will trigger a system anomaly."""
        # Higher commit risk + lower health score = higher anomaly likelihood
        health_penalty = 100.0 - current_health_score
        likelihood = (commit_risk * 0.75) + (health_penalty * 0.25)
        return min(100.0, max(1.0, round(likelihood, 1)))

    def calculate_deployment_impact_score(self, cpu_drift: float, memory_drift: float, anomaly_score: float, is_anomaly: bool) -> float:
        """Calculates deployment impact score based on resource shifts and anomalies."""
        base = 0.0
        if is_anomaly:
            base += 40.0
        base += (anomaly_score * 0.3)
        base += (max(0.0, cpu_drift) * 0.4) + (max(0.0, memory_drift) * 0.5)
        return min(100.0, max(0.0, round(base, 1)))

    async def correlate_change_impact(self, deployment_id: str, repo: str, commit_hash: str, cpu_drift: float, memory_drift: float) -> dict:
        """Analyzes a deployment release and generates change impact correlations & AI diagnostics."""
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # 1. Fetch Commit Details
        cursor.execute("SELECT * FROM commits WHERE hash = ?", (commit_hash,))
        commit_row = cursor.fetchone()
        if not commit_row:
            # Fallback mock commit
            cursor.execute(
                "INSERT OR IGNORE INTO commits (hash, author, timestamp, message, additions, deletions) VALUES (?, ?, datetime('now'), ?, ?, ?)",
                (commit_hash, "developer", f"Deploy release update for {repo}", 85, 15)
            )
            cursor.execute(
                "INSERT INTO file_changes (commit_hash, filename, additions, deletions) VALUES (?, ?, ?, ?)",
                (commit_hash, f"{repo}/database_helper.py", 85, 15)
            )
            conn.commit()
            cursor.execute("SELECT * FROM commits WHERE hash = ?", (commit_hash,))
            commit_row = cursor.fetchone()
            
        commit_info = dict(commit_row)
        
        # Fetch files
        cursor.execute("SELECT filename, additions, deletions FROM file_changes WHERE commit_hash = ?", (commit_hash,))
        files = [dict(r) for r in cursor.fetchall()]
        
        # Calculate Risk Profile
        commit_risk = self.calculate_commit_risk_score(commit_info["additions"], commit_info["deletions"], files)
        
        # 2. Run Isolation Forest Anomaly Engine simulation
        sim_metrics = {
            "cpu_usage": 45.0 + cpu_drift,
            "memory_usage": 60.0 + memory_drift,
            "network_in": 50.0 + random.uniform(-10, 50),
            "network_out": 70.0 + random.uniform(-10, 50)
        }
        detection = anomaly_engine.detect(sim_metrics)
        is_anomaly = detection["is_anomaly"]
        anomaly_score = detection["anomaly_score"]
        
        # 3. Calculate deployment impact score
        impact_score = self.calculate_deployment_impact_score(cpu_drift, memory_drift, anomaly_score, is_anomaly)
        
        # Get latest health score from system or mock
        from app.services.model_service import model_service
        health_data = model_service.get_health_score()
        current_health = health_data.get("health_score", 90.0)
        
        anomaly_likelihood = self.calculate_anomaly_likelihood(commit_risk, current_health)
        
        # 4. Trigger recovery action simulation if anomaly is severe
        recovery_action = "None"
        anomalies_triggered = 0
        if is_anomaly or impact_score > 60.0:
            anomalies_triggered = random.randint(1, 3)
            # Pick a recovery action
            if "database" in repo or "db" in repo:
                recovery_action = "Recycled connections pool & restarted database-primary pod"
            else:
                recovery_action = f"Scaled replicas to 3 and restarted degraded {repo} pod"
                
        # 5. Invoke Gemini (or fallback formatted explanation)
        file_list_str = ", ".join([f.get("filename") for f in files]) if files else f"{repo} source files"
        
        confidence = min(99, max(5, int(impact_score * 1.1 + (15 if is_anomaly else 0))))
        minutes_after = random.randint(2, 6)
        
        ai_explanation = ""
        if llm_service.has_key:
            try:
                prompt = (
                    f"Create a concise 2-sentence SRE Root Cause Summary linking a git release to cluster metrics changes.\n"
                    f"Details:\n"
                    f"- Commit hash: {commit_hash}\n"
                    f"- Author: {commit_info['author']}\n"
                    f"- Changed files: {file_list_str}\n"
                    f"- CPU Drift: {cpu_drift}%\n"
                    f"- Memory Drift: {memory_drift}%\n"
                    f"- Anomaly Detected: {is_anomaly}\n"
                    f"- Anomaly Score: {anomaly_score}\n"
                    f"- Confidence that deployment caused drift: {confidence}%\n\n"
                    f"Follow this exact wording style:\n"
                    f"'Commit {commit_hash} modified {file_list_str}. {minutes_after} minutes after deployment, memory usage increased/changed by {memory_drift}%. Confidence: {confidence}% that deployment contributed to the anomaly.'"
                )
                ai_explanation = llm_service.generate_content(prompt, "You are a senior site reliability engineer correlating git releases to telemetry spikes.")
            except Exception as e:
                logger.error(f"Gemini correlation generation failed: {e}")
                
        if not ai_explanation or len(ai_explanation.strip()) < 5:
            # Fallback generator
            drift_direction = "increased" if memory_drift >= 0 else "decreased"
            ai_explanation = (
                f"Commit {commit_hash} modified {file_list_str}. "
                f"{minutes_after} minutes after deployment, memory usage {drift_direction} by {abs(memory_drift)}%. "
                f"Confidence: {confidence}% that deployment contributed to the anomaly."
            )
            
        # 6. Update deployment record with metrics
        cursor.execute(
            """
            UPDATE deployment_events 
            SET cpu_drift = ?, memory_drift = ?, impact_score = ?, anomalies_triggered = ?, status = ?
            WHERE id = ?
            """,
            (cpu_drift, memory_drift, impact_score, anomalies_triggered, "success", deployment_id)
        )
        
        # 7. Insert change impact event
        impact_id = f"imp-{random.randint(104, 9999)}"
        cursor.execute(
            """
            INSERT OR REPLACE INTO change_impact_events 
            (id, deployment_id, commit_hash, timestamp, metric_change_cpu, metric_change_mem, anomaly_score, anomaly_detected, recovery_action, ai_explanation, risk_score, anomaly_likelihood)
            VALUES (?, ?, ?, datetime('now'), ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (impact_id, deployment_id, commit_hash, cpu_drift, memory_drift, anomaly_score, 1 if is_anomaly else 0, recovery_action, ai_explanation, commit_risk, anomaly_likelihood)
        )
        
        conn.commit()
        conn.close()
        
        logger.info(f"Correlated change impact for deploy {deployment_id}. Impact score: {impact_score}")
        
        return {
            "impact_id": impact_id,
            "deployment_id": deployment_id,
            "commit_hash": commit_hash,
            "timestamp": datetime.utcnow().isoformat(),
            "cpu_drift": cpu_drift,
            "memory_drift": memory_drift,
            "anomaly_score": anomaly_score,
            "is_anomaly": is_anomaly,
            "recovery_action": recovery_action,
            "ai_explanation": ai_explanation,
            "commit_risk": commit_risk,
            "anomaly_likelihood": anomaly_likelihood,
            "impact_score": impact_score
        }

    def get_change_history(self, limit: int = 20) -> list:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT i.*, d.repo, d.environment, d.status as deployment_status, c.message, c.author 
            FROM change_impact_events i
            JOIN deployment_events d ON i.deployment_id = d.id
            JOIN commits c ON i.commit_hash = c.hash
            ORDER BY i.timestamp DESC LIMIT ?
            """,
            (limit,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(r) for r in rows]

    def get_change_impact_summary(self) -> dict:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Calculate deployment success rate
        # Let's say a deployment is successful if impact score < 50
        cursor.execute("SELECT COUNT(*) FROM deployment_events")
        total_deploys = cursor.fetchone()[0] or 1
        
        cursor.execute("SELECT COUNT(*) FROM deployment_events WHERE impact_score < 50")
        success_deploys = cursor.fetchone()[0] or 0
        
        success_rate = round((success_deploys / total_deploys) * 100, 1)
        
        # Average risk score of all tracked commits
        cursor.execute("SELECT AVG(risk_score) FROM change_impact_events")
        avg_risk = cursor.fetchone()[0] or 15.0
        
        # Total anomalies triggered by deployments
        cursor.execute("SELECT SUM(anomalies_triggered) FROM deployment_events")
        total_anoms = cursor.fetchone()[0] or 0
        
        conn.close()
        return {
            "success_rate": success_rate,
            "average_commit_risk": round(avg_risk, 1),
            "anomalies_correlated": int(total_anoms),
            "total_deployments": int(total_deploys)
        }

change_impact_service = ChangeImpactService()
