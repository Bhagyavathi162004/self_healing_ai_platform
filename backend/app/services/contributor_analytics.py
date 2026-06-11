import logging
from app.utils.db import get_db_connection

logger = logging.getLogger("contributor-analytics")

class ContributorAnalytics:
    def get_contributors_summary(self) -> list:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # We want to select all contributors, then calculate their dynamic risk index based on their commits' deployment impact scores.
        cursor.execute("SELECT * FROM contributors ORDER BY commit_count DESC")
        rows = cursor.fetchall()
        
        contributors = []
        for r in rows:
            c = dict(r)
            
            # Fetch all commits by this contributor
            cursor.execute("SELECT hash FROM commits WHERE author = ?", (c["username"],))
            user_commits = [row["hash"] for row in cursor.fetchall()]
            
            if user_commits:
                # Get deployment impact scores for these commits
                placeholders = ",".join("?" for _ in user_commits)
                query = f"SELECT impact_score FROM deployment_events WHERE commit_hash IN ({placeholders})"
                cursor.execute(query, user_commits)
                deployments = cursor.fetchall()
                
                if deployments:
                    scores = [d["impact_score"] for d in deployments]
                    avg_impact = sum(scores) / len(scores)
                else:
                    avg_impact = 10.0 # Nominal default
            else:
                avg_impact = 10.0
                
            # Assign risk level based on average impact
            c["risk_score"] = round(avg_impact, 1)
            if avg_impact > 60.0:
                c["risk_level"] = "HIGH"
            elif avg_impact > 30.0:
                c["risk_level"] = "MEDIUM"
            else:
                c["risk_level"] = "LOW"
                
            contributors.append(c)
            
        conn.close()
        return contributors

    def get_contributor_details(self, username: str) -> dict:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM contributors WHERE username = ?", (username,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return None
            
        c = dict(row)
        
        # Fetch associated commits
        cursor.execute("SELECT * FROM commits WHERE author = ? ORDER BY timestamp DESC", (username,))
        c["commits"] = [dict(r) for r in cursor.fetchall()]
        
        conn.close()
        return c

contributor_analytics = ContributorAnalytics()
