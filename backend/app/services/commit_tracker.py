import logging
from app.utils.db import get_db_connection

logger = logging.getLogger("commit-tracker")

class CommitTracker:
    def track_commit(self, commit_hash: str, author: str, timestamp: str, message: str, additions: int, deletions: int, file_changes: list) -> dict:
        """Saves a commit and its modified files, and updates contributor statistics."""
        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            # 1. Insert/Replace Commit
            cursor.execute(
                "INSERT OR REPLACE INTO commits (hash, author, timestamp, message, additions, deletions) VALUES (?, ?, ?, ?, ?, ?)",
                (commit_hash, author, timestamp, message, additions, deletions)
            )
            
            # 2. Insert File Changes
            # First remove existing changes for this hash to avoid duplicates on re-deploy/re-webhook
            cursor.execute("DELETE FROM file_changes WHERE commit_hash = ?", (commit_hash,))
            for fc in file_changes:
                filename = fc.get("filename")
                file_add = fc.get("additions", 0)
                file_del = fc.get("deletions", 0)
                cursor.execute(
                    "INSERT INTO file_changes (commit_hash, filename, additions, deletions) VALUES (?, ?, ?, ?)",
                    (commit_hash, filename, file_add, file_del)
                )
                
            # 3. Update Contributor stats
            cursor.execute("SELECT commit_count, additions, deletions FROM contributors WHERE username = ?", (author,))
            contrib = cursor.fetchone()
            if contrib:
                new_count = contrib["commit_count"] + 1
                new_add = contrib["additions"] + additions
                new_del = contrib["deletions"] + deletions
                cursor.execute(
                    "UPDATE contributors SET commit_count = ?, additions = ?, deletions = ? WHERE username = ?",
                    (new_count, new_add, new_del, author)
                )
            else:
                # Setup avatar
                avatar_url = f"https://api.dicebear.com/7.x/adventurer/svg?seed={author}"
                cursor.execute(
                    "INSERT INTO contributors (username, name, avatar_url, commit_count, additions, deletions) VALUES (?, ?, ?, 1, ?, ?)",
                    (author, author.replace("-", " ").title(), avatar_url, additions, deletions)
                )
                
            conn.commit()
            logger.info(f"Successfully tracked commit {commit_hash} by {author}")
            return {
                "hash": commit_hash,
                "author": author,
                "timestamp": timestamp,
                "message": message,
                "additions": additions,
                "deletions": deletions,
                "files": file_changes
            }
        except Exception as e:
            conn.rollback()
            logger.error(f"Error tracking commit {commit_hash}: {e}")
            raise e
        finally:
            conn.close()

    def get_recent_commits(self, limit: int = 20) -> list:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM commits ORDER BY timestamp DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        
        commits = []
        for r in rows:
            commit_dict = dict(r)
            # Fetch files
            cursor.execute("SELECT filename, additions, deletions FROM file_changes WHERE commit_hash = ?", (commit_dict["hash"],))
            commit_dict["files"] = [dict(f) for f in cursor.fetchall()]
            commits.append(commit_dict)
            
        conn.close()
        return commits

    def get_commit_details(self, commit_sha: str) -> dict:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM commits WHERE hash = ? OR hash LIKE ?", (commit_sha, f"{commit_sha}%"))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return None
            
        commit_dict = dict(row)
        cursor.execute("SELECT filename, additions, deletions FROM file_changes WHERE commit_hash = ?", (commit_dict["hash"],))
        commit_dict["files"] = [dict(f) for f in cursor.fetchall()]
        conn.close()
        return commit_dict

commit_tracker = CommitTracker()
