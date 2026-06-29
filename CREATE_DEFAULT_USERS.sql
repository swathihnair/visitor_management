-- Create default Admin and Security users
-- Run this in Supabase SQL Editor

-- Insert Admin User
INSERT INTO users (name, email, password, role, created_at)
VALUES (
    'System Admin',
    'admin@system.com',
    'admin123',
    'admin',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Insert Security User
INSERT INTO users (name, email, password, role, created_at)
VALUES (
    'Security Guard',
    'security@system.com',
    'security123',
    'security',
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Verify users were created
SELECT id, name, email, role FROM users WHERE role IN ('admin', 'security');

-- Success message
SELECT 'Default users created successfully!' AS status,
       'Admin: admin@system.com / admin123' AS admin_login,
       'Security: security@system.com / security123' AS security_login;
