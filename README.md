# Self-Healing AI Infrastructure & Change Intelligence Platform

This repository contains a production-grade, resource-optimized, and self-healing infrastructure observability & change intelligence platform. The platform features an active FastAPI backend, a responsive React/Vite web application served via Nginx, ML-powered anomaly detection, autonomous Kubernetes healing actions, a Gemini AI SRE conversational assistant, and a lightweight observability stack (Prometheus, Grafana, Loki, cAdvisor, and Node Exporter) tuned for 8GB RAM host environments.

---

## 🏗️ Architecture Overview

The system architecture coordinates the following components:

```
                  ┌──────────────────────┐
                  │      React App       │
                  │   (ChangeIntel UI)   │
                  └──────────┬───────────┘
                             │ (Fetch Telemetry & Chat Ops)
                             ▼
                  ┌──────────────────────┐
                  │    FastAPI Backend   │◄───────► Google Gemini AI
                  │  (Self-Healing API)  │          (RCA & Diagnostics)
                  └──────────┬───────────┘
                             │ (Remediation / Scaling Actions)
                             ▼
                  ┌──────────────────────┐
                  │  Kubernetes Cluster  │
                  │   (Minikube / Prod)  │
                  └────┬────────────┬────┘
                       │            │
             ┌─────────┘            └─────────┐
             ▼                                ▼
 ┌──────────────────────┐          ┌──────────────────────┐
 │      Prometheus      │◄─────────┤         Loki         │
 │   (Metrics Scrape)   │          │ (Consolidated Logs)  │
 └──────────▲───────────┘          └──────────▲───────────┘
            │                                 │
      ┌─────┴──────────┐                      │
      │                │                      │
 ┌────┴─────┐    ┌─────┴────┐       ┌─────────┴───────────┐
 │  Node    │    │ cAdvisor │       │ Container Stdout/   │
 │ Exporter │    │ (Docker) │       │ Logging Pipelines   │
 └──────────┘    └──────────┘       └─────────────────────┘
```

1. **Frontend (Vite + React served by Nginx)**: A dark-themed, glassmorphic dashboard showcasing live health charts, deployment logs, ML anomaly predictions, an interactive **Self-Healing timeline**, and a **conversational AI Ops terminal**.
2. **Backend (FastAPI)**: Coordinates system metrics, processes ML anomaly detection requests, connects to Google Gemini (or realistic local mock diagnostics), executes autonomous pod recycles/replica scaling, triggers Discord webhook/email alerts, and hosts the API Gateway.
3. **Observability Stack**:
   - **Prometheus & Grafana**: Aggregates hardware/runtime metrics and provisions dashboards.
   - **Loki**: Micro-sized logs aggregator.
   - **Node Exporter & cAdvisor**: Exports machine/container telemetry.
   - **MLflow Server**: Tracks ML training parameters, anomaly boundaries, and models.

---

## 💾 Resource Configuration (8GB RAM Optimizations)
To guarantee smooth execution on machines with as little as 8GB RAM:
* **Frontend**: Max 150MB RAM, 25% CPU (Nginx-backed)
* **Backend**: Max 128MB RAM, 20% CPU
* **MLflow Server**: Max 150MB RAM, 25% CPU (`--workers 1` optimization)
* **Prometheus**: Max 150MB RAM, 25% CPU (server limits and requests mapped)
* **Grafana**: Max 128MB RAM, 20% CPU
* **Loki**: Max 128MB RAM, 20% CPU
* **cAdvisor**: Max 80MB RAM, 15% CPU
* **Node Exporter**: Max 50MB RAM, 10% CPU
* **Total Resource Ceiling**: ~964MB RAM (less than 12% of an 8GB system)

---

## 📡 Access Endpoints

| Component | Port | Endpoint / Console URL |
| :--- | :--- | :--- |
| **ChangeIntel UI** | `80` (Prod) / `5173` (Dev) | [http://localhost:80](http://localhost:80) / [http://localhost:5173](http://localhost:5173) |
| **FastAPI Backend** | `8000` | [http://localhost:8000/docs](http://localhost:8000/docs) (Interactive Swagger Docs) |
| **MLflow Server** | `5000` | [http://localhost:5000](http://localhost:5000) (Model Registry) |
| **Prometheus Scraper** | `9090` | [http://localhost:9090](http://localhost:9090) |
| **Grafana Console** | `3000` | [http://localhost:3000](http://localhost:3000) (Credentials: `admin` / `admin`) |
| **Loki Log Engine** | `3100` | [http://localhost:3100/ready](http://localhost:3100/ready) |
| **cAdvisor Metrics** | `8088` | [http://localhost:8088](http://localhost:8088) |
| **Node Exporter** | `9100` | [http://localhost:9100/metrics](http://localhost:9100/metrics) |

---

## 🛠️ Run and Startup Instructions

### 1. Setup API Keys
Before running, copy `.env.example` or edit `.env` in the root:
```ini
GEMINI_API_KEY=your_google_gemini_api_key_here
DISCORD_WEBHOOK_URL=your_discord_webhook_url_here
```

### 2. Local Execution (Docker Compose - Production)
To spin up the platform in production mode with static Nginx builds and resource allocations:
```bash
docker compose -f docker-compose.prod.yml up --build -d
```

### 3. Local Kubernetes Execution (Minikube)
Deploy automatically using the provided orchestration script. It loads local environment files, deploys Kubernetes Secret resources, registers the `ServiceAccount` and RBAC cluster policies, and tracks the workload rollout:
```bash
chmod +x scripts/deploy-minikube.sh
./scripts/deploy-minikube.sh
```

---

## 📖 Operational Documentation
For detailed guides and reference playbooks, refer to:
* **[Deployment Operations Guide](file:///C:/Users/Asus/.gemini/antigravity/scratch/self-healing-infra/docs/deployment_guide.md)**: Steps to deploy via Compose or Minikube.
* **[Terraform Infrastructure Guide](file:///C:/Users/Asus/.gemini/antigravity/scratch/self-healing-infra/docs/terraform_guide.md)**: Provisioning workloads, secrets, and Helm releases.
* **[CI/CD Workflow Guide](file:///C:/Users/Asus/.gemini/antigravity/scratch/self-healing-infra/docs/cicd_guide.md)**: Setup guides for GitHub Actions integration.
* **[Troubleshooting Playbook](file:///C:/Users/Asus/.gemini/antigravity/scratch/self-healing-infra/docs/troubleshooting_guide.md)**: Port mapping conflicts, self-healing RBAC authorization, and webhook configurations.
