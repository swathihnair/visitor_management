@echo off
echo ========================================
echo INSTALLING DJANGO BACKEND
echo ========================================
echo.
echo Installing Python packages...
echo.

cd /d "%~dp0"
pip install -r requirements.txt

echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Run: START_DJANGO.bat
echo.
pause
