output "namespace" {
  value       = kubernetes_namespace.platform_ns.metadata[0].name
  description = "The namespace where the application is deployed"
}

output "frontend_service_url" {
  value       = "http://localhost:30080"
  description = "The local NodePort URL to access the Frontend UI"
}

output "backend_service_port" {
  value       = kubernetes_service.backend_svc.spec[0].port[0].port
  description = "Internal service port of the backend API"
}
