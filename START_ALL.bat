@echo off
echo ========================================
echo STARTING VISITOR MANAGEMENT SYSTEM
echo ========================================
echo.
echo This will start both:
echo   - Backend (Django) on port 3001
echo   - Frontend (Astro) on port 4321
echo.
echo ========================================
echo.

echo Starting Backend...
start "Django Backend" cmd /k "cd backend && START_DJANGO.bat"

timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Astro Frontend" cmd /k "START_FRONTEND.bat"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo.
echo Backend:  http://localhost:3001/api/
echo Frontend: http://localhost:4321
echo.
echo Press any key to close this window...
pause >nul
