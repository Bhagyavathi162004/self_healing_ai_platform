# Terraform Infrastructure Guide

This guide details steps to provision platform infrastructure and Kubernetes resources using Terraform.

## 1. Prerequisites
- Install [Terraform CLI](https://developer.hashicorp.com/terraform/downloads) (>= 1.5.0).
- Have a running Kubernetes cluster (e.g., Minikube) and configure target kubeconfig path (`~/.kube/config`).

## 2. Infrastructure Variables
Customize target credentials and sizing by passing input variables or using a `terraform.tfvars` file:

```hcl
# terraform.tfvars
namespace        = "self-healing-infra"
app_replicas     = 2
gemini_api_key   = "AIzaSy..."
discord_webhook  = "https://discord.com/api/webhooks/..."
grafana_password = "SecureAdminPassword"
```

## 3. Provisioning Workloads & RBAC

```bash
# Navigate to terraform directory
cd terraform

# Initialize providers (Kubernetes, Helm)
terraform init

# Validate configuration syntax
terraform validate

# Plan and preview resource creations (includes ServiceAccount, Roles, Secrets, Deployments, and Helm charts)
terraform plan -var="gemini_api_key=AIzaSy..." -var="discord_webhook_url=https://..."

# Apply and spin up the components
terraform apply -var="gemini_api_key=AIzaSy..." -var="discord_webhook_url=https://..."
```

## 4. Provisioned Resources
Applying the Terraform configurations will deploy:
1. **Namespace**: `self-healing-infra`
2. **Kubernetes Secret**: `platform-secrets` (mapping environment keys for Gemini & Discord)
3. **RBAC Policies**:
   - `ServiceAccount`: `api-gateway-sa` (attached to the API Gateway)
   - `Role`: `api-gateway-role` (with pod deletion and deployment scaling permissions)
   - `RoleBinding`: Binds service account to role
4. **Deployments**:
   - `api-gateway` (FastAPI backend)
   - `change-intel-ui` (Vite frontend served via Nginx)
5. **Helm Releases**:
   - `prometheus` (configured with resource limits & requests)
   - `grafana` (configured with resource limits & requests)
