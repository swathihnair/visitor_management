-- Check if visitor accounts exist
-- Run this in Supabase SQL Editor to verify

-- 1. Check approved registrations
SELECT 
    id,
    name,
    email,
    status,
    created_at,
    approved_at
FROM registrations 
WHERE status = 'approved' 
ORDER BY approved_at DESC;

-- 2. Check visitor user accounts
SELECT 
    id,
    name,
    email,
    role,
    created_at
FROM users 
WHERE role = 'visitor'
ORDER BY created_at DESC;

-- 3. Find approved registrations WITHOUT user accounts
SELECT 
    r.id as registration_id,
    r.name,
    r.email,
    r.status,
    'NO ACCOUNT' as issue
FROM registrations r
WHERE r.status = 'approved'
    AND r.email IS NOT NULL
    AND NOT EXISTS (
        SELECT 1 FROM users u 
        WHERE u.email = r.email AND u.role = 'visitor'
    );
