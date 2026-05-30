# Operations Troubleshooting Guide

This playbook outlines common issues, diagnostic scripts, and remediation paths.

## 1. Kubernetes RBAC & Permission Errors
If the self-healing engine logs permission errors when trying to restart pods or scale deployments:
- **Symptom**: `Failed to restart pod... Forbidden (403)` or `Kubernetes API command failure`.
- **Verification**: Check if the backend pod is running with the correct ServiceAccount:
  ```bash
  kubectl get pod -l app=api-gateway -n self-healing-infra -o jsonpath='{.items[*].spec.serviceAccountName}'
  ```
  It should output `api-gateway-sa`.
- **Mitigation**: Ensure that `k8s/backend-deployment.yaml` has been fully applied and the ServiceAccount, Role, and RoleBinding exist in the `self-healing-infra` namespace.

## 2. Gemini AI Key & Fallback Warnings
If the Gemini API key is missing or invalid:
- **Symptom**: LLM service logs warning `GEMINI_API_KEY not configured. Falling back to platform mock LLM diagnostics.`
- **Mitigation**: The system is designed to fall back gracefully to a realistic mock LLM diagnostic response for anomaly and deployment analyses. To enable live Gemini AI queries, ensure `GEMINI_API_KEY` is set in your `.env` or injected as a secret.

## 3. Discord Alerting & Webhooks
If autonomous self-healing events are not appearing in your Discord channel:
- **Verification**: Check the backend logs to see if notifications are being sent or mocked:
  ```bash
  docker compose logs backend | grep -i alert
  ```
  If it logs `[MOCK ALERTS]`, the webhook URL is missing.
- **Mitigation**: Ensure `DISCORD_WEBHOOK_URL` is set. If running on Kubernetes, ensure `platform-secrets` has been updated and the backend deployment has loaded it.

## 4. Port Collisions
If ports are already in use, containers will exit.
- **cAdvisor (8088)**: Change the host port mapping in `docker-compose.yml` if `8088` is blocked.
- **FastAPI (8000)**: Check for other running services using `lsof -i :8000` or `netstat -ano | findstr :8000`.

## 5. MLflow Server Restarts or OOMs
If MLflow crashes continuously, verify its RAM consumption.
- **Workers count**: Ensure `--workers 1` is appended to the server command to minimize process scaling.
- **Limits**: Verify that compose deploy resources allow at least 150MB of memory space.
