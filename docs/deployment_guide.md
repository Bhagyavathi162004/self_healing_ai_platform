# Platform Deployment Guide

This guide details steps to deploy the Change Intelligence, Anomaly Observability & Self-Healing platform to production environments.

## 1. Secrets Configuration
The platform integrates Google Gemini AI (for Root-Cause Analysis and conversational SRE chat) and Discord Webhook alerts. 

Create a `.env` file in the root directory (or use host environment variables):
```ini
# Add your Google Gemini API Key
GEMINI_API_KEY=AIzaSy...

# Add your Discord Webhook URL for autonomous healing alerts
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

## 2. Local Compose Deploy (Production Profile)
The production compose profile optimizes logging volume, persistently maps MLflow SQLite datasets, applies strict RAM resource quotas, and routes static frontend assets via Nginx.

Ensure your `.env` contains the required credentials before starting the containers:
```bash
# Start production containers (images built with Nginx frontend)
docker compose -f docker-compose.prod.yml up --build -d
```

## 3. Local Kubernetes Deploy (Minikube)
The Minikube deployment script automatically builds the container images, injects credentials from your `.env` file as a Kubernetes Secret, provisions the dedicated ServiceAccount RBAC policies, and rolls out the workloads.

```bash
# Set execution permission and run the script
chmod +x scripts/deploy-minikube.sh
./scripts/deploy-minikube.sh
```

To configure secrets manually on a standard Kubernetes cluster without the script:
1. Copy `k8s/secrets.yaml.template` to `k8s/secrets.yaml`.
2. Populate the base64-encoded values of your API keys.
3. Apply: `kubectl apply -f k8s/secrets.yaml`
4. Deploy the workloads:
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/backend-deployment.yaml
   kubectl apply -f k8s/frontend-deployment.yaml
   kubectl apply -f k8s/monitoring-resources.yaml
   ```

## 4. Post-Deployment Validation
Verify the availability of cluster endpoint ports (including new self-healing and AI API endpoints):

```bash
# Set execution permission and run validation checks
chmod +x scripts/validate-deployment.sh
./scripts/validate-deployment.sh
```
