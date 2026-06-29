@echo off
echo ========================================
echo SETTING UP VIRTUAL ENVIRONMENT
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Creating virtual environment...
python -m venv venv

echo.
echo Step 2: Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Step 3: Upgrading pip...
python -m pip install --upgrade pip

echo.
echo Step 4: Installing Django packages...
pip install -r requirements.txt

echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Virtual environment created at: backend/venv/
echo.
echo To activate the virtual environment:
echo   cd backend
echo   venv\Scripts\activate
echo.
echo Then run the server:
echo   python manage.py runserver 0.0.0.0:3001
echo.
pause
