@echo off
echo ========================================
echo ADD EMAIL/PHONE/PASSWORD TO REGISTRATIONS
echo ========================================
echo.
echo INSTRUCTIONS:
echo 1. Go to your Supabase Dashboard
echo 2. Navigate to: SQL Editor
echo 3. Click "New Query"
echo 4. Copy the contents of: ADD_EMAIL_PHONE_PASSWORD.sql
echo 5. Paste into the SQL Editor
echo 6. Click "Run" or press Ctrl+Enter
echo.
echo This will add the following columns to registrations table:
echo   - email (TEXT)
echo   - phone (TEXT)  
echo   - password (TEXT)
echo.
echo After running the SQL, try registering again!
echo.
pause
