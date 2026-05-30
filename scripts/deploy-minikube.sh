#!/bin/bash
set -e

echo "🚀 Starting Minikube Deployment Pipeline..."

if ! minikube status | grep -q "Running"; then
    echo "⚠️ Minikube is not running. Starting minikube..."
    minikube start --memory=4096 --cpus=2
fi

echo "🔄 Switching Docker daemon context to Minikube..."
eval $(minikube docker-env)

echo "📦 Building Docker images inside Minikube..."
docker build -t change-intel-backend:latest ./backend
docker build -t change-intel-frontend:latest -f ./frontend/Dockerfile.prod ./frontend

echo "⚓ Deploying namespace..."
kubectl apply -f k8s/namespace.yaml

# Load environment variables from .env file if it exists
GEMINI_KEY=""
DISCORD_URL=""
if [ -f .env ]; then
    echo "📝 Extracting credentials from local .env file..."
    # Safely extract values without sourcing
    GEMINI_KEY=$(grep -E "^GEMINI_API_KEY=" .env | cut -d'=' -f2- | tr -d '\r' || echo "")
    DISCORD_URL=$(grep -E "^DISCORD_WEBHOOK_URL=" .env | cut -d'=' -f2- | tr -d '\r' || echo "")
fi

echo "🔒 Syncing secrets config 'platform-secrets' to cluster..."
kubectl create secret opaque platform-secrets \
    --from-literal=GEMINI_API_KEY="$GEMINI_KEY" \
    --from-literal=DISCORD_WEBHOOK_URL="$DISCORD_URL" \
    -n self-healing-infra --dry-run=client -o yaml | kubectl apply -f -

echo "⚓ Deploying rest of the workloads to local cluster..."
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/monitoring-resources.yaml

echo "⌛ Waiting for deployment rollouts..."
kubectl rollout status deployment/api-gateway -n self-healing-infra --timeout=90s
kubectl rollout status deployment/change-intel-ui -n self-healing-infra --timeout=90s

echo "✅ Deployment complete! Exposing Frontend service endpoint..."
minikube service change-intel-ui -n self-healing-infra
