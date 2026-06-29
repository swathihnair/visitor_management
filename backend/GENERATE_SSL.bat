@echo off
echo ========================================
echo GENERATE SSL CERTIFICATE FOR HTTPS
echo ========================================
echo.
echo This will create a self-signed SSL certificate for local development.
echo Your browser will show a security warning - this is normal.
echo.
pause

cd /d "%~dp0"

if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
)

python generate_ssl_cert.py

echo.
pause
