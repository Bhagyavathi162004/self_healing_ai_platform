#!/bin/bash
# Deployment Validation Script

echo "🔍 Validating platform endpoints..."

endpoints=(
  "http://localhost:8000/health"
  "http://localhost:8000/api/v1/ml/detect-anomaly"
  "http://localhost:8000/api/v1/recovery-history"
  "http://localhost:8000/api/v1/ai-insights"
  "http://localhost:5000/"
  "http://localhost:5173"
  "http://localhost:9090/-/healthy"
)

errors=0

for url in "${endpoints[@]}"; do
  echo -n "Testing $url... "
  
  # Fetch HTTP status code
  status_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 4 "$url" || echo "000")
  
  if [[ "$status_code" =~ ^(200|302|301|401)$ ]]; then
    echo "✅ OK ($status_code)"
  else
    echo "❌ FAILED ($status_code)"
    errors=$((errors + 1))
  fi
done

if [ $errors -eq 0 ]; then
  echo "🎉 All service endpoints are online and responsive!"
  exit 0
else
  echo "⚠️ $errors service endpoints failed validation checks. Review logs using 'docker compose logs'."
  exit 1
fi
