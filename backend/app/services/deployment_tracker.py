import logging
from app.utils.db import get_db_connection

logger = logging.getLogger("deployment-tracker")

class DeploymentTracker:
    def register_deployment(self, id: str, repo: str, commit_hash: str, environment: str = "production", status: str = "success", cpu_drift: float = 0.0, memory_drift: float = 0.0, impact_score: float = 0.0, anomalies_triggered: int = 0) -> dict:
        """Stores or updates a deployment event in the sqlite DB."""
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                """
                INSERT OR REPLACE INTO deployment_events 
                (id, repo, commit_hash, timestamp, environment, status, cpu_drift, memory_drift, impact_score, anomalies_triggered)
                VALUES (?, ?, ?, datetime('now'), ?, ?, ?, ?, ?, ?)
                """,
                (id, repo, commit_hash, environment, status, cpu_drift, memory_drift, impact_score, anomalies_triggered)
            )
            conn.commit()
            logger.info(f"Registered deployment {id} for repo {repo} at commit {commit_hash}")
            return {
                "id": id,
                "repo": repo,
                "commit_hash": commit_hash,
                "environment": environment,
                "status": status,
                "cpu_drift": cpu_drift,
                "memory_drift": memory_drift,
                "impact_score": impact_score,
                "anomalies_triggered": anomalies_triggered
            }
        except Exception as e:
            conn.rollback()
            logger.error(f"Error registering deployment {id}: {e}")
            raise e
        finally:
            conn.close()

    def get_deployments(self, limit: int = 20) -> list:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT d.*, c.message, c.author, c.timestamp as commit_timestamp 
            FROM deployment_events d
            LEFT JOIN commits c ON d.commit_hash = c.hash
            ORDER BY d.timestamp DESC LIMIT ?
            """,
            (limit,)
        )
        rows = cursor.fetchall()
        conn.close()
        return [dict(r) for r in rows]

    def get_deployment_by_id(self, dep_id: str) -> dict:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT d.*, c.message, c.author, c.timestamp as commit_timestamp 
            FROM deployment_events d
            LEFT JOIN commits c ON d.commit_hash = c.hash
            WHERE d.id = ?
            """,
            (dep_id,)
        )
        row = cursor.fetchone()
        conn.close()
        return dict(row) if row else None

deployment_tracker = DeploymentTracker()
