import sqlite3
import os
import random
from datetime import datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "change_intelligence.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Commits Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS commits (
        hash TEXT PRIMARY KEY,
        author TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        message TEXT NOT NULL,
        additions INTEGER DEFAULT 0,
        deletions INTEGER DEFAULT 0
    )
    """)
    
    # 2. File Changes Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS file_changes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        commit_hash TEXT NOT NULL,
        filename TEXT NOT NULL,
        additions INTEGER DEFAULT 0,
        deletions INTEGER DEFAULT 0,
        FOREIGN KEY (commit_hash) REFERENCES commits (hash) ON DELETE CASCADE
    )
    """)
    
    # 3. Contributors Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS contributors (
        username TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        avatar_url TEXT,
        commit_count INTEGER DEFAULT 0,
        additions INTEGER DEFAULT 0,
        deletions INTEGER DEFAULT 0
    )
    """)
    
    # 4. Deployment Events Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS deployment_events (
        id TEXT PRIMARY KEY,
        repo TEXT NOT NULL,
        commit_hash TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        environment TEXT NOT NULL,
        status TEXT NOT NULL,
        cpu_drift REAL DEFAULT 0.0,
        memory_drift REAL DEFAULT 0.0,
        impact_score REAL DEFAULT 0.0,
        anomalies_triggered INTEGER DEFAULT 0,
        FOREIGN KEY (commit_hash) REFERENCES commits (hash)
    )
    """)
    
    # 5. Change Impact Events Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS change_impact_events (
        id TEXT PRIMARY KEY,
        deployment_id TEXT NOT NULL,
        commit_hash TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        metric_change_cpu REAL DEFAULT 0.0,
        metric_change_mem REAL DEFAULT 0.0,
        anomaly_score REAL DEFAULT 0.0,
        anomaly_detected INTEGER DEFAULT 0,
        recovery_action TEXT,
        ai_explanation TEXT,
        risk_score REAL DEFAULT 0.0,
        anomaly_likelihood REAL DEFAULT 0.0,
        FOREIGN KEY (deployment_id) REFERENCES deployment_events (id) ON DELETE CASCADE,
        FOREIGN KEY (commit_hash) REFERENCES commits (hash)
    )
    """)
    
    conn.commit()
    
    # Check if table is empty before seeding
    cursor.execute("SELECT COUNT(*) FROM commits")
    if cursor.fetchone()[0] == 0:
        seed_data(conn)
        
    conn.close()

def seed_data(conn):
    cursor = conn.cursor()
    now = datetime.utcnow()
    
    # Seed Contributors
    contributors_data = [
        ("alice-sre", "Alice Vance", "https://api.dicebear.com/7.x/adventurer/svg?seed=Alice", 14, 1850, 420),
        ("bob-dev", "Robert Chen", "https://api.dicebear.com/7.x/adventurer/svg?seed=Robert", 28, 4820, 1950),
        ("charlie-ops", "Charlie Smith", "https://api.dicebear.com/7.x/adventurer/svg?seed=Charlie", 9, 310, 85),
        ("gemini-bot", "Gemini Autopilot", "https://api.dicebear.com/7.x/bottts/svg?seed=Gemini", 45, 12800, 11000)
    ]
    
    cursor.executemany(
        "INSERT INTO contributors (username, name, avatar_url, commit_count, additions, deletions) VALUES (?, ?, ?, ?, ?, ?)",
        contributors_data
    )
    
    # Seed Commits
    commits_data = [
        (
            "a5d91c2", 
            "bob-dev", 
            (now - timedelta(minutes=45)).isoformat(), 
            "feat(inventory): optimize db fetch buffers & scale query pool size", 
            145, 
            22
        ),
        (
            "8f3a91b", 
            "alice-sre", 
            (now - timedelta(hours=3)).isoformat(), 
            "fix(auth): reduce memory footprint in user session manager", 
            42, 
            18
        ),
        (
            "fd23c91", 
            "charlie-ops", 
            (now - timedelta(hours=12)).isoformat(), 
            "chore(k8s): adjust deployment limits and readiness probes", 
            12, 
            4
        ),
        (
            "cb71a93", 
            "bob-dev", 
            (now - timedelta(days=1, hours=2)).isoformat(), 
            "refactor(payment): update stripe client initialization flow", 
            98, 
            67
        ),
        (
            "d8f2b31", 
            "alice-sre", 
            (now - timedelta(days=2)).isoformat(), 
            "ci(github): add lint checks and dependency audit job", 
            35, 
            0
        )
    ]
    
    cursor.executemany(
        "INSERT INTO commits (hash, author, timestamp, message, additions, deletions) VALUES (?, ?, ?, ?, ?, ?)",
        commits_data
    )
    
    # Seed File Changes
    file_changes_data = [
        # a5d91c2
        ("a5d91c2", "inventory-service/app/db.py", 112, 10),
        ("a5d91c2", "inventory-service/requirements.txt", 5, 2),
        ("a5d91c2", "inventory-service/app/queries.py", 28, 10),
        # 8f3a91b
        ("8f3a91b", "auth-service/session.py", 32, 12),
        ("8f3a91b", "auth-service/tests/test_session.py", 10, 6),
        # fd23c91
        ("fd23c91", "k8s/deployments/inventory.yaml", 8, 2),
        ("fd23c91", "k8s/deployments/auth.yaml", 4, 2),
        # cb71a93
        ("cb71a93", "payment-service/stripe_client.py", 75, 45),
        ("cb71a93", "payment-service/utils.py", 23, 22),
        # d8f2b31
        ("d8f2b31", ".github/workflows/ci.yml", 35, 0)
    ]
    
    cursor.executemany(
        "INSERT INTO file_changes (commit_hash, filename, additions, deletions) VALUES (?, ?, ?, ?)",
        file_changes_data
    )
    
    # Seed Deployment Events
    deployments_data = [
        (
            "dep-102",
            "inventory-service",
            "a5d91c2",
            (now - timedelta(minutes=40)).isoformat(),
            "production",
            "success",
            35.8,
            42.5,
            78.4,
            2
        ),
        (
            "dep-101",
            "auth-service",
            "8f3a91b",
            (now - timedelta(hours=2, minutes=55)).isoformat(),
            "production",
            "success",
            2.4,
            -5.1,
            12.5,
            0
        ),
        (
            "dep-103",
            "payment-service",
            "fd23c91",
            (now - timedelta(hours=11, minutes=50)).isoformat(),
            "production",
            "success",
            -1.2,
            0.5,
            8.0,
            0
        )
    ]
    
    cursor.executemany(
        "INSERT INTO deployment_events (id, repo, commit_hash, timestamp, environment, status, cpu_drift, memory_drift, impact_score, anomalies_triggered) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        deployments_data
    )
    
    # Seed Change Impact Events
    # This correlates Commit -> Deployment -> Metric Change -> Anomaly -> Recovery Action -> AI Explanation
    impact_events_data = [
        (
            "imp-102",
            "dep-102",
            "a5d91c2",
            (now - timedelta(minutes=30)).isoformat(),
            35.8,
            42.5,
            84.2,
            1,
            "Scaled inventory-service replica count to 3 & recycled database pools",
            "Commit `a5d91c2` modified `db.py` in `inventory-service`. Four minutes after deployment, memory usage increased by 42.5% and CPU spike of 35.8% was observed. Confidence: 88% that the pool size increase contributed directly to DB connection leakage and subsequent container metric drift.",
            78.4,
            88.0
        ),
        (
            "imp-101",
            "dep-101",
            "8f3a91b",
            (now - timedelta(hours=2, minutes=45)).isoformat(),
            2.4,
            -5.1,
            15.2,
            0,
            "None",
            "Commit `8f3a91b` modified `session.py` in `auth-service`. Deployment completed successfully. Telemetry indicates stable memory usage (-5.1% drift) and nominal CPU load. Confidence: 3% that deployment had any negative impact.",
            12.5,
            3.0
        )
    ]
    
    cursor.executemany(
        "INSERT INTO change_impact_events (id, deployment_id, commit_hash, timestamp, metric_change_cpu, metric_change_mem, anomaly_score, anomaly_detected, recovery_action, ai_explanation, risk_score, anomaly_likelihood) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        impact_events_data
    )
    
    conn.commit()
