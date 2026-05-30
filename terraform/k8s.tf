resource "kubernetes_deployment" "backend" {
  metadata {
    name      = "api-gateway"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
  spec {
    replicas = var.app_replicas
    selector {
      match_labels = {
        app = "api-gateway"
      }
    }
    template {
      metadata {
        labels = {
          app = "api-gateway"
        }
      }
      spec {
        service_account_name = kubernetes_service_account.api_gateway_sa.metadata[0].name
        container {
          name  = "backend"
          image = "change-intel-backend:latest"
          port {
            container_port = 8000
          }
          env {
            name = "GEMINI_API_KEY"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.platform_secrets.metadata[0].name
                key  = "GEMINI_API_KEY"
              }
            }
          }
          env {
            name = "DISCORD_WEBHOOK_URL"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.platform_secrets.metadata[0].name
                key  = "DISCORD_WEBHOOK_URL"
              }
            }
          }
          env {
            name  = "ENV"
            value = "production"
          }
          env {
            name  = "DEBUG"
            value = "false"
          }
          env {
            name  = "PORT"
            value = "8000"
          }
          env {
            name  = "MOCK_METRICS"
            value = "false"
          }
          resources {
            limits = {
              cpu    = "200m"
              memory = "128Mi"
            }
            requests = {
              cpu    = "50m"
              memory = "64Mi"
            }
          }
          liveness_probe {
            http_get {
              path = "/health"
              port = 8000
            }
            initial_delay_seconds = 15
            period_seconds        = 10
          }
          readiness_probe {
            http_get {
              path = "/health"
              port = 8000
            }
            initial_delay_seconds = 10
            period_seconds        = 5
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "backend_svc" {
  metadata {
    name      = "api-gateway"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
  spec {
    selector = {
      app = "api-gateway"
    }
    port {
      port        = 8000
      target_port = 8000
    }
  }
}

resource "kubernetes_deployment" "frontend" {
  metadata {
    name      = "change-intel-ui"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
  spec {
    replicas = var.app_replicas
    selector {
      match_labels = {
        app = "change-intel-ui"
      }
    }
    template {
      metadata {
        labels = {
          app = "change-intel-ui"
        }
      }
      spec {
        container {
          name  = "frontend"
          image = "change-intel-frontend:latest"
          port {
            container_port = 5173
          }
          resources {
            limits = {
              cpu    = "250m"
              memory = "200Mi"
            }
            requests = {
              cpu    = "50m"
              memory = "100Mi"
            }
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "frontend_svc" {
  metadata {
    name      = "change-intel-ui"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
  spec {
    type = "NodePort"
    selector = {
      app = "change-intel-ui"
    }
    port {
      port        = 80
      target_port = 5173
      node_port   = 30080
    }
  }
}

resource "kubernetes_secret" "platform_secrets" {
  metadata {
    name      = "platform-secrets"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }

  data = {
    GEMINI_API_KEY      = var.gemini_api_key
    DISCORD_WEBHOOK_URL = var.discord_webhook_url
  }

  type = "Opaque"
}

resource "kubernetes_service_account" "api_gateway_sa" {
  metadata {
    name      = "api-gateway-sa"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
}

resource "kubernetes_role" "api_gateway_role" {
  metadata {
    name      = "api-gateway-role"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }

  rule {
    api_groups = [""]
    resources  = ["pods"]
    verbs      = ["get", "list", "watch", "delete"]
  }

  rule {
    api_groups = ["apps"]
    resources  = ["deployments", "deployments/scale"]
    verbs      = ["get", "list", "patch", "update"]
  }
}

resource "kubernetes_role_binding" "api_gateway_role_binding" {
  metadata {
    name      = "api-gateway-role-binding"
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Role"
    name      = kubernetes_role.api_gateway_role.metadata[0].name
  }

  subject {
    kind      = "ServiceAccount"
    name      = kubernetes_service_account.api_gateway_sa.metadata[0].name
    namespace = kubernetes_namespace.platform_ns.metadata[0].name
  }
}

