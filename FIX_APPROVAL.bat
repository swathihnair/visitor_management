@echo off
echo ========================================
echo FIX APPROVAL UPDATE ISSUE
echo ========================================
echo.
echo The approval button is not working because Supabase
echo needs an UPDATE policy on the registrations table.
echo.
echo STEPS TO FIX:
echo.
echo 1. Go to: https://zpnuplktfnbufdqxmmrg.supabase.co
echo 2. Click "SQL Editor" in the left menu
echo 3. Click "New Query"
echo 4. Copy and paste the contents of FIX_APPROVAL_UPDATE.sql
echo 5. Click "Run" button
echo.
echo After running the SQL, the approval feature will work!
echo.
echo ========================================
pause
