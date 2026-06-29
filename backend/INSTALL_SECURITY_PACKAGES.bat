@echo off
echo ========================================
echo INSTALLING SECURITY PACKAGES
echo ========================================
echo.
echo Installing JWT authentication and rate limiting packages...
echo.

cd /d "%~dp0"

if exist "venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call venv\Scripts\activate.bat
    
    echo.
    echo Installing packages...
    pip install djangorestframework-simplejwt==5.3.1
    pip install django-ratelimit==4.1.0
    
    echo.
    echo ========================================
    echo SECURITY PACKAGES INSTALLED!
    echo ========================================
    echo.
    echo Next steps:
    echo 1. Restart Django backend: START_DJANGO.bat
    echo 2. Run HASH_EXISTING_PASSWORDS.bat to hash existing passwords
    echo.
) else (
    echo ERROR: Virtual environment not found!
    echo Please run SETUP_VENV.bat first
    echo.
)

pause
