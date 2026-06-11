import os
import hmac
import hashlib
import random
import logging
from fastapi import APIRouter, Request, Header, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional

from app.services.github_service import github_service
from app.services.commit_tracker import commit_tracker
from app.services.contributor_analytics import contributor_analytics
from app.services.deployment_tracker import deployment_tracker
from app.services.change_impact_service import change_impact_service

logger = logging.getLogger("github-routes")
router = APIRouter()

# Webhook payload structures (GitHub webhook payload format)
class WebhookCommitAuthor(BaseModel):
    name: str
    email: str
    username: Optional[str] = None

class WebhookCommit(BaseModel):
    id: str
    message: str
    timestamp: str
    author: WebhookCommitAuthor
    added: List[str] = []
    removed: List[str] = []
    modified: List[str] = []

class WebhookPayload(BaseModel):
    ref: Optional[str] = None
    before: Optional[str] = None
    after: Optional[str] = None
    commits: List[WebhookCommit] = []
    repository: Optional[dict] = None
    pusher: Optional[dict] = None

# Manual release simulation payload
class FileChangePayload(BaseModel):
    filename: str
    additions: int
    deletions: int

class SimulateReleasePayload(BaseModel):
    repo: str
    commit_hash: str
    author: str
    message: str
    cpu_drift: float
    memory_drift: float
    file_changes: List[FileChangePayload]

@router.get("/api/v1/recent-commits")
async def get_recent_commits():
    try:
        commits = commit_tracker.get_recent_commits(limit=15)
        return {"commits": commits}
    except Exception as e:
        logger.error(f"Error fetching commits: {e}")
        # Fallback to github service directly
        commits = await github_service.get_recent_commits()
        return {"commits": commits}

@router.get("/api/v1/commit-details/{hash}")
async def get_commit_details(hash: str):
    details = commit_tracker.get_commit_details(hash)
    if not details:
        details = await github_service.get_commit_details(hash)
    if not details:
        raise HTTPException(status_code=404, detail=f"Commit {hash} not found.")
    return details

@router.get("/api/v1/contributors")
async def get_contributors():
    contribs = contributor_analytics.get_contributors_summary()
    if not contribs:
        contribs = await github_service.get_contributors_list()
    return {"contributors": contribs}

@router.get("/api/v1/deployment-history")
async def get_deployment_history():
    history = deployment_tracker.get_deployments(limit=20)
    return {"history": history}

@router.get("/api/v1/change-history")
async def get_change_history():
    history = change_impact_service.get_change_history(limit=20)
    return {"history": history}

@router.get("/api/v1/deployment-events")
async def get_deployment_events():
    """Alias for deployment history providing structured KPI tracking."""
    history = deployment_tracker.get_deployments(limit=20)
    summary = change_impact_service.get_change_impact_summary()
    return {
        "events": history,
        "metrics": summary
    }

@router.get("/api/v1/change-impact")
async def get_change_impact():
    summary = change_impact_service.get_change_impact_summary()
    history = change_impact_service.get_change_history(limit=10)
    return {
        "summary": summary,
        "impact_events": history
    }

# Background runner task for webhook processing
async def process_webhook_push(payload: WebhookPayload):
    try:
        repo_name = payload.repository.get("name", "unknown") if payload.repository else "unknown-service"
        for commit in payload.commits:
            sha = commit.id[:7]
            author_username = commit.author.username or commit.author.name.lower().replace(" ", "-")
            
            # Formulate file changes
            file_changes = []
            for file in commit.added:
                file_changes.append({"filename": file, "additions": random.randint(10, 50), "deletions": 0})
            for file in commit.modified:
                file_changes.append({"filename": file, "additions": random.randint(5, 40), "deletions": random.randint(2, 20)})
            for file in commit.removed:
                file_changes.append({"filename": file, "additions": 0, "deletions": random.randint(5, 30)})
                
            if not file_changes:
                file_changes = [{"filename": "src/index.js", "additions": 15, "deletions": 5}]
                
            total_add = sum(fc["additions"] for fc in file_changes)
            total_del = sum(fc["deletions"] for fc in file_changes)
            
            # 1. Track Commit
            commit_tracker.track_commit(
                commit_hash=sha,
                author=author_username,
                timestamp=commit.timestamp,
                message=commit.message,
                additions=total_add,
                deletions=total_del,
                file_changes=file_changes
            )
            
            # 2. Register Deployment (Mock successful environment push)
            dep_id = f"dep-{random.randint(200, 999)}"
            deployment_tracker.register_deployment(
                id=dep_id,
                repo=repo_name,
                commit_hash=sha,
                environment="production",
                status="success"
            )
            
            # 3. Assess impact with random metric drifts (as if running in real cluster)
            # High risk commits have a 45% chance of severe telemetry drifts
            is_high_risk = any(k in commit.message.lower() or any("db" in f["filename"] for f in file_changes) for k in ["leak", "buffer", "pool", "db", "queries"])
            if is_high_risk or random.random() < 0.25:
                cpu_drift = random.uniform(25.0, 55.0)
                mem_drift = random.uniform(30.0, 60.0)
            else:
                cpu_drift = random.uniform(-4.0, 8.0)
                mem_drift = random.uniform(-3.0, 5.0)
                
            await change_impact_service.correlate_change_impact(
                deployment_id=dep_id,
                repo=repo_name,
                commit_hash=sha,
                cpu_drift=cpu_drift,
                memory_drift=mem_drift
            )
            
            logger.info(f"Finished processing webhook change correlation for commit {sha}")
    except Exception as e:
        logger.error(f"Error executing background webhook change correlation: {e}")

@router.post("/api/v1/github/webhook")
async def github_webhook(
    request: Request, 
    background_tasks: BackgroundTasks,
    x_hub_signature_256: Optional[str] = Header(None)
):
    """Listens for GitHub Push/PR events and correlates commit impacts in background."""
    body = await request.body()
    
    # Optional Signature Validation
    webhook_secret = os.getenv("GITHUB_WEBHOOK_SECRET")
    if webhook_secret and x_hub_signature_256:
        hash_type, signature = x_hub_signature_256.split("=")
        if hash_type == "sha256":
            mac = hmac.new(webhook_secret.encode(), msg=body, digestmod=hashlib.sha256)
            if not hmac.compare_digest(mac.hexdigest(), signature):
                raise HTTPException(status_code=401, detail="Invalid webhook signature")
                
    # Parse payload
    try:
        import json
        payload_dict = json.loads(body.decode())
        payload = WebhookPayload(**payload_dict)
    except Exception as e:
        logger.error(f"Failed to parse webhook payload: {e}")
        raise HTTPException(status_code=400, detail="Invalid webhook format")
        
    # Queue background task to keep webhook response fast
    background_tasks.add_task(process_webhook_push, payload)
    
    return {"status": "accepted", "message": "GitHub change queued for analysis"}

@router.post("/api/v1/simulate-release")
async def simulate_release(payload: SimulateReleasePayload):
    """API endpoint to manually trigger a full Git commit -> Deploy -> Telemetry Drift timeline event."""
    try:
        # Convert file changes to list of dicts
        files = [{"filename": fc.filename, "additions": fc.additions, "deletions": fc.deletions} for fc in payload.file_changes]
        
        total_add = sum(fc["additions"] for fc in files)
        total_del = sum(fc["deletions"] for fc in files)
        
        # 1. Save Commit
        commit_tracker.track_commit(
            commit_hash=payload.commit_hash[:7],
            author=payload.author,
            timestamp=datetime.utcnow().isoformat(),
            message=payload.message,
            additions=total_add,
            deletions=total_del,
            file_changes=files
        )
        
        # 2. Save Deployment
        dep_id = f"dep-{random.randint(100, 999)}"
        deployment_tracker.register_deployment(
            id=dep_id,
            repo=payload.repo,
            commit_hash=payload.commit_hash[:7],
            environment="production",
            status="success"
        )
        
        # 3. Assess Change Impact (ML prediction & Gemini explanation & Healing action execution)
        correlation = await change_impact_service.correlate_change_impact(
            deployment_id=dep_id,
            repo=payload.repo,
            commit_hash=payload.commit_hash[:7],
            cpu_drift=payload.cpu_drift,
            memory_drift=payload.memory_drift
        )
        
        return {
            "status": "success",
            "message": "Git release simulated and correlated successfully.",
            "correlation": correlation
        }
    except Exception as e:
        logger.error(f"Failed to simulate release: {e}")
        raise HTTPException(status_code=500, detail=str(e))
