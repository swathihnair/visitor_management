@echo off
echo ========================================
echo STARTING DJANGO WITH HTTPS
echo ========================================
echo.
echo Backend will run on: https://localhost:3001
echo.
echo NOTE: Your browser will show a security warning.
echo This is normal for self-signed certificates.
echo Click "Advanced" then "Proceed to localhost"
echo.

cd /d "%~dp0"

REM Activate virtual environment if it exists
if exist "venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
) else (
    echo Warning: Virtual environment not found. Using global Python.
)

REM Check if SSL certificates exist
if not exist "ssl_certs\localhost.crt" (
    echo.
    echo ERROR: SSL certificates not found!
    echo Please run GENERATE_SSL.bat first to create certificates.
    echo.
    pause
    exit /b 1
)

echo.
echo Starting Django with HTTPS...
echo Press Ctrl+C to stop the server
echo.

REM Install django-extensions if not installed
pip show django-extensions >nul 2>&1
if errorlevel 1 (
    echo Installing django-extensions for HTTPS support...
    pip install django-extensions Werkzeug pyOpenSSL
)

REM Start Django with SSL
python manage.py runserver_plus --cert-file ssl_certs/localhost.crt --key-file ssl_certs/localhost.key 0.0.0.0:3001

pause
