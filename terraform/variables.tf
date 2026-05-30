variable "namespace" {
  type        = string
  description = "Kubernetes namespace for the platform"
  default     = "self-healing-infra"
}

variable "app_replicas" {
  type        = number
  description = "Number of backend and frontend replicas"
  default     = 1
}

variable "grafana_password" {
  type        = string
  description = "Admin password for Grafana instance"
  default     = "admin"
}

variable "gemini_api_key" {
  type        = string
  description = "API key for Google Gemini GenAI SDK"
  default     = ""
  sensitive   = true
}

variable "discord_webhook_url" {
  type        = string
  description = "Webhook URL for Discord alerting notifications"
  default     = ""
  sensitive   = true
}

