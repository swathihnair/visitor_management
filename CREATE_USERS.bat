@echo off
echo ========================================
echo CREATE DEFAULT ADMIN AND SECURITY USERS
echo ========================================
echo.
echo This will guide you to create default login accounts.
echo.
echo DEFAULT CREDENTIALS:
echo.
echo   ADMIN
echo   Email: admin@system.com
echo   Password: admin123
echo.
echo   SECURITY
echo   Email: security@system.com
echo   Password: security123
echo.
echo ========================================
echo SETUP STEPS:
echo ========================================
echo.
echo 1. Open Supabase Dashboard:
echo    https://zpnuplktfnbufdqxmmrg.supabase.co
echo.
echo 2. Click "SQL Editor" in the left menu
echo.
echo 3. Click "New Query"
echo.
echo 4. Copy and paste the contents of:
echo    CREATE_DEFAULT_USERS.sql
echo.
echo 5. Click "Run" button
echo.
echo ========================================
echo AFTER SETUP:
echo ========================================
echo.
echo You can login at: http://localhost:4321
echo.
echo Admin Login:
echo   Role: Admin
echo   Email: admin@system.com
echo   Password: admin123
echo.
echo Security Login:
echo   Role: Security
echo   Email: security@system.com
echo   Password: security123
echo.
echo ========================================
echo.
echo See DEFAULT_LOGIN_CREDENTIALS.md for more details.
echo.
pause
