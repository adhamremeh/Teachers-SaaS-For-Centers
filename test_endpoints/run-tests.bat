@echo off
chcp 65001 >nul
setlocal

set "ROOT_DIR=%~dp0.."
cd /d "%ROOT_DIR%"

echo.
echo ==================================================
echo   Teachers-SaaS Endpoints Automated Test Runner
echo ==================================================
echo.

echo [1/2] Ensuring Docker infrastructure (PostgreSQL + MinIO) is running...
docker compose up -d db minio >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Failed to start Docker services. Please make sure Docker Desktop is running.
    if not "%1"=="--no-pause" pause
    exit /b 1
)

echo [2/2] Running all endpoint test suites...
node "%~dp0run-all.js"
set "EXIT_CODE=%ERRORLEVEL%"

echo.
if %EXIT_CODE% equ 0 (
    echo [SUCCESS] All endpoint tests passed!
) else (
    echo [FAILED] Some tests failed. Exit code: %EXIT_CODE%
)

if not "%1"=="--no-pause" pause
exit /b %EXIT_CODE%
