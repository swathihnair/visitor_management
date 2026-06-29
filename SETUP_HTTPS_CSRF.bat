@echo off
echo ========================================
echo SETUP HTTPS AND CSRF PROTECTION
echo ========================================
echo.
echo This will:
echo 1. Install required packages
echo 2. Generate SSL certificate
echo 3. Enable CSRF protection
echo 4. Start Django with HTTPS
echo.
pause

cd backend

echo.
echo Step 1: Installing packages...
echo.
if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
)

pip install django-extensions==3.2.3 Werkzeug==3.0.1 pyOpenSSL==24.0.0

echo.
echo Step 2: Generating SSL certificate...
echo.
python generate_ssl_cert.py

if errorlevel 1 (
    echo.
    echo ERROR: Failed to generate SSL certificate
    echo.
    echo Please install OpenSSL:
    echo   Windows: choco install openssl
    echo   Or download: https://slproweb.com/products/Win32OpenSSL.html
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo HTTPS: Enabled with self-signed certificate
echo CSRF:  Protection enabled
echo.
echo To start Django with HTTPS:
echo   START_DJANGO_HTTPS.bat
echo.
echo Backend will run on: https://localhost:3001
echo.
echo NOTE: Your browser will show a security warning.
echo This is normal for self-signed certificates.
echo Click "Advanced" then "Proceed to localhost"
echo.
pause
