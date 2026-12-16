@echo off
setlocal
cd /d "%~dp0backend"

echo ========================================
echo   Teachers-SaaS Database Seed
echo ========================================
echo.

call npm run db:seed
if errorlevel 1 (
  echo.
  echo [ERROR] Database seed failed. Check that PostgreSQL is running and backend/.env is configured.
  pause
  exit /b 1
)

echo.
echo [SUCCESS] Database seeded successfully!
pause
