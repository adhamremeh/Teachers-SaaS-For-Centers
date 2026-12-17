@echo off
setlocal
cd /d "%~dp0backend"

echo ========================================
echo   Teachers-SaaS Database Reset + Seed
echo ========================================
echo.
echo This DELETES EVERYTHING in the database from backend/.env:
echo users, levels, settings, audit logs, courses, lessons, questions,
echo quizzes, homeworks and all submissions. It cannot be undone.
echo It then creates a demo center: 6 teachers (English and Arabic),
echo 2 assistants and 41 students with progress and grades.
echo All seeded accounts use the password: password123
echo.
set /p CONFIRM=Type Y to wipe and seed the database:
if /i not "%CONFIRM%"=="Y" (
  echo Cancelled. Nothing was changed.
  pause
  exit /b 0
)
echo.

call npm run db:seed
if errorlevel 1 (
  echo.
  echo [ERROR] Database seed failed. Nothing was wiped if PostgreSQL or MinIO was unreachable.
  echo Check that both are running ^(docker compose up -d^) and backend/.env is configured.
  pause
  exit /b 1
)

echo.
echo [SUCCESS] Database wiped and seeded. See docs/test-data.md for the accounts.
pause
