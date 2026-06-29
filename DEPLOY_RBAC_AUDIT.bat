@echo off
echo ========================================
echo DEPLOY RBAC AND AUDIT LOGGING
echo ========================================
echo.
echo This will deploy:
echo 1. Role-Based Access Control (RBAC)
echo 2. Account Lockout (after 5 failed attempts)
echo 3. Audit Logging (all actions logged)
echo.
echo ========================================
echo STEP 1: Create database tables
echo ========================================
echo.
echo Go to Supabase SQL Editor and run:
echo CREATE_AUDIT_AND_LOCKOUT_TABLES.sql
echo.
pause
echo.
echo ========================================
echo STEP 2: Restart Django backend
echo ========================================
echo.
echo The new RBAC and audit modules will be loaded automatically.
echo.
cd backend
python manage.py runserver 0.0.0.0:3001
