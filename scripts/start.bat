@echo off
REM ============================================================
REM  Self-Healing AI Platform - Start Script (Windows)
REM  Cleans old containers then builds and starts fresh
REM ============================================================

echo.
echo ============================================
echo   Step 1: Cleaning up old containers...
echo ============================================
docker compose down --remove-orphans --volumes --timeout 30 2>nul

echo.
echo ============================================
echo   Step 2: Building and starting all services...
echo ============================================
docker compose up --build -d

echo.
echo ============================================
echo   Step 3: Waiting for services to be healthy...
echo ============================================
timeout /t 20 /nobreak >nul

echo.
echo ============================================
echo   Checking container status...
echo ============================================
docker compose ps

echo.
echo ============================================
echo   Platform is starting up!
echo.
echo   Frontend:    http://localhost:5173
echo   Backend API: http://localhost:8001/docs
echo   MLflow:      http://localhost:5000
echo   Prometheus:  http://localhost:9090
echo   Grafana:     http://localhost:3000 (admin/admin)
echo   Loki:        http://localhost:3100/ready
echo ============================================
echo.
echo   To stop and clean up, run:
echo     scripts\cleanup.bat
echo ============================================
echo.
