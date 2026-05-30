# GitHub Actions CI/CD Guide

This guide details pipeline structures and secrets mapping for the automated build and rollout workflows.

## 1. Secrets Mapping
To run deployments to target Kubernetes clusters, configure the following secrets in your GitHub repository:
- `KUBECONFIG_DATA`: The base64-encoded string of your `~/.kube/config` file.
- `GEMINI_API_KEY` (Optional): Key for Google Gemini GenAI SDK.
- `DISCORD_WEBHOOK_URL` (Optional): Webhook URL for Discord notifications.

To encode your kubeconfig string locally:
```bash
cat ~/.kube/config | base64 -w 0
# For macOS/Linux if 'base64 -w' isn't supported, use:
# cat ~/.kube/config | base64 | tr -d '\n'
```

## 2. CI/CD Workflow Stages
Every commit or pull request triggers the following sequence:
1. **Lint and Test**: Installs backend Python dependencies and executes syntax checks via `flake8`.
2. **Build Images**: Builds local backend image and compiles frontend assets into an optimized production Nginx container using `Dockerfile.prod`.
3. **K8s Rollout**:
   - **Dry-run Validation**: Runs `kubectl apply --dry-run=client` to verify K8s manifest syntax before modifying the cluster.
   - **Apply Manifests**: Applies the YAML manifests to the target cluster (including any optional `k8s/secrets.yaml` containing API credentials).
   - **Rollout Verification**: Runs `kubectl rollout status` and blocks the pipeline if services fail to start within 90 seconds.
