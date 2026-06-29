@echo off
echo ========================================
echo STARTING DJANGO WITH VIRTUAL ENVIRONMENT
echo ========================================
echo.

cd /d "%~dp0"

:: Check if virtual environment exists
if not exist "venv\Scripts\activate.bat" (
    echo ERROR: Virtual environment not found!
    echo.
    echo Please run SETUP_VENV.bat first to create the virtual environment.
    echo.
    pause
    exit /b 1
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Starting Django server on port 3001...
echo Server URL: http://localhost:3001
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

python manage.py runserver 0.0.0.0:3001
