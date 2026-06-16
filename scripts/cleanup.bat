@echo off
REM ============================================================
REM  Self-Healing AI Platform - Cleanup Script (Windows)
REM  Stops all containers, removes them, prunes images & volumes
REM ============================================================

echo.
echo ============================================
echo   Stopping all platform containers...
echo ============================================
docker compose down --remove-orphans --volumes --timeout 30

echo.
echo ============================================
echo   Removing dangling images and build cache...
echo ============================================
docker image prune -f
docker builder prune -f

echo.
echo ============================================
echo   Cleanup Complete!
echo   All containers, volumes, and build cache
echo   have been removed. Ready for a fresh start.
echo ============================================
echo.
