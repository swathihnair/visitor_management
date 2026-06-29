@echo off
echo ========================================
echo SETUP VISITOR LOGIN FEATURE
echo ========================================
echo.
echo This will guide you through setting up the visitor login feature.
echo.
echo WHAT THIS FEATURE DOES:
echo  - Visitors register with email and password
echo  - Company admin approves the registration
echo  - Visitor can login after approval
echo  - Visitors see their pass status
echo.
echo ========================================
echo STEP 1: DATABASE SETUP
echo ========================================
echo.
echo You need to run this SQL file in Supabase:
echo   ADD_VISITOR_ACCOUNTS.sql
echo.
echo Steps:
echo 1. Open https://zpnuplktfnbufdqxmmrg.supabase.co
echo 2. Click "SQL Editor" in the left menu
echo 3. Click "New Query"
echo 4. Copy and paste contents of ADD_VISITOR_ACCOUNTS.sql
echo 5. Click "Run"
echo.
pause
echo.
echo ========================================
echo STEP 2: RESTART BACKEND
echo ========================================
echo.
echo The backend has been updated with new functionality.
echo Please restart the Django server:
echo.
echo   cd backend
echo   START_DJANGO.bat
echo.
pause
echo.
echo ========================================
echo STEP 3: TEST THE FEATURE
echo ========================================
echo.
echo To test the feature:
echo.
echo 1. Register a visitor at: http://localhost:4321/scan-form
echo    - Fill in phone, email, and password
echo.
echo 2. Login as Company Admin: http://localhost:4321
echo    - Approve the visitor
echo.
echo 3. Try visitor login: http://localhost:4321
echo    - Select role: "Visitor"
echo    - Use the email and password from step 1
echo.
echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo See VISITOR_LOGIN_FEATURE.md for full documentation.
echo.
pause
