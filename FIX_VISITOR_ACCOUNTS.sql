-- Create visitor accounts for all approved registrations
-- Run this in Supabase SQL Editor NOW

-- First, let's see which visitors are approved but don't have accounts
SELECT r.name, r.email, r.status
FROM registrations r
WHERE r.status = 'approved'
    AND r.email IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM users u 
        WHERE u.email = r.email AND u.role = 'visitor'
    );

-- Now create the accounts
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
SELECT id, name, email, role, created_at FROM users WHERE role = 'visitor';
