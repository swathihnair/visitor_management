@echo off
echo ========================================
echo STARTING DJANGO BACKEND SERVER
echo ========================================
echo.

cd /d "%~dp0"

:: Check if virtual environment exists
if exist "venv\Scripts\activate.bat" (
    echo Using virtual environment...
    call venv\Scripts\activate.bat
) else (
    echo WARNING: Virtual environment not found!
    echo Using global Python installation.
    echo.
    echo To create virtual environment, run: SETUP_VENV.bat
    echo.
)

echo Server will run on: http://localhost:3001
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

python manage.py runserver 0.0.0.0:3001
