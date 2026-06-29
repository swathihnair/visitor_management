-- Create visitor user account for already approved registrations
-- Run this in Supabase SQL Editor

-- This will create user accounts for approved visitors who don't have accounts yet
INSERT INTO users (name, email, password, role, created_at)
SELECT 
    r.name,
    r.email,
    r.password,
    'visitor' as role,
    NOW() as created_at
FROM registrations r
WHERE r.status = 'approved'
    AND r.email IS NOT NULL
    AND r.password IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM users u 
        WHERE u.email = r.email AND u.role = 'visitor'
    );

-- Verify the accounts were created
SELECT * FROM users WHERE role = 'visitor';
