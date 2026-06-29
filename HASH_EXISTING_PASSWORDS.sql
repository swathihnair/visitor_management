-- WARNING: This script must be run AFTER updating the backend code
-- The existing plain text passwords in the database need to be hashed
-- You'll need to manually hash each password using Django's make_password()

-- INSTRUCTIONS:
-- 1. First, install new packages: run backend/INSTALL_SECURITY_PACKAGES.bat
-- 2. Restart Django backend
-- 3. All NEW registrations will automatically have hashed passwords
-- 4. For EXISTING users, you have two options:

-- OPTION A: Reset all passwords (RECOMMENDED for production)
-- Users will need to register again with new passwords

-- OPTION B: Manually update each password hash
-- For each user, you need to:
-- 1. Get their plain password from current database
-- 2. Run this Python script to hash it:
--    python -c "from django.contrib.auth.hashers import make_password; print(make_password('their_password'))"
-- 3. Update the database with the hash:
--    UPDATE users SET password = 'hashed_password_here' WHERE email = 'user@email.com';

-- Example for existing default users:
-- UPDATE users SET password = 'pbkdf2_sha256$...' WHERE email = 'admin@system.com';
-- UPDATE users SET password = 'pbkdf2_sha256$...' WHERE email = 'security@system.com';

-- Same for registrations table:
-- UPDATE registrations SET password = 'pbkdf2_sha256$...' WHERE email = 'visitor@email.com';

-- NOTE: For testing/development, you can create new users with the new system
-- Old users with plain text passwords won't be able to login until passwords are hashed

SELECT 'IMPORTANT: Read the instructions in this file before proceeding!' as warning;
