# 🔐 Default Login Credentials

## System Login Details

After running `CREATE_DEFAULT_USERS.sql` in Supabase, you can use these default accounts:

---

## 👨‍💼 Admin Account

**Role:** Admin  
**Email:** `admin@system.com`  
**Password:** `admin123`

**Access:** 
- Admin Dashboard: http://localhost:4321/admin
- Can add companies
- Can add buildings
- Can view all reports

---

## 🔒 Security Account

**Role:** Security  
**Email:** `security@system.com`  
**Password:** `security123`

**Access:**
- Security Dashboard: http://localhost:4321/security
- Can scan visitor passes
- Can check-in visitors
- Can check-out visitors
- View live gate feed

---

## How to Login

1. Go to: http://localhost:4321
2. Select the appropriate role from dropdown
3. Enter email and password
4. Click "log in"

---

## Setup Instructions

### Step 1: Create Default Users in Supabase

1. Open Supabase: https://zpnuplktfnbufdqxmmrg.supabase.co
2. Click "SQL Editor" in left menu
3. Click "New Query"
4. Copy and paste contents of `CREATE_DEFAULT_USERS.sql`
5. Click "Run"

You should see:
```
✓ Default users created successfully!
✓ Admin: admin@system.com / admin123
✓ Security: security@system.com / security123
```

### Step 2: Test Login

**Test Admin:**
```
URL: http://localhost:4321
Role: Admin
Email: admin@system.com
Password: admin123
```

**Test Security:**
```
URL: http://localhost:4321
Role: Security
Email: security@system.com
Password: security123
```

---

## Company Admin Accounts

Company admin accounts are created automatically when you add a company in the Admin Dashboard.

**Example:**
- Add company "TechCorp" with email: `admin@techcorp.com` and password: `techcorp123`
- A company admin account is created automatically
- Login with those credentials and role "Company Admin"

---

## Creating Additional Users

### Option 1: Through Admin Dashboard (Future Feature)
Add user management section to admin dashboard

### Option 2: Directly in Supabase
```sql
INSERT INTO users (name, email, password, role, approved, created_at)
VALUES (
    'New Security Guard',
    'security2@system.com',
    'password123',
    'security',
    true,
    NOW()
);
```

### Option 3: Use API
```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Admin",
    "email": "admin2@system.com",
    "password": "admin123",
    "role": "admin"
  }'
```

---

## All User Roles

| Role | Dashboard | Description |
|------|-----------|-------------|
| **admin** | /admin | Full system access, manage companies/buildings |
| **company-admin** | /company-admin | Approve visitors for their company |
| **security** | /security | Check-in/out visitors, gate control |
| **visitor** | /visitor-pass | View their visitor pass after approval |

---

## Security Notes

⚠️ **IMPORTANT:**
- These are **default credentials** for testing
- Change passwords before production use
- Passwords are stored in **plain text** currently
- Implement password hashing for production

### To Change Password:

```sql
UPDATE users 
SET password = 'new_password_here'
WHERE email = 'admin@system.com';
```

---

## Password Best Practices (For Production)

1. **Hash passwords** using bcrypt or argon2
2. **Require strong passwords** (min 8 chars, uppercase, numbers)
3. **Add password reset** functionality
4. **Enable 2FA** for admin accounts
5. **Audit login attempts**

---

## Quick Reference Card

```
┌─────────────────────────────────────────────────┐
│         DEFAULT LOGIN CREDENTIALS               │
├─────────────────────────────────────────────────┤
│                                                 │
│  ADMIN                                          │
│  Email: admin@system.com                        │
│  Password: admin123                             │
│                                                 │
│  SECURITY                                       │
│  Email: security@system.com                     │
│  Password: security123                          │
│                                                 │
│  Login URL: http://localhost:4321              │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## Troubleshooting

### "User not found"
- Run `CREATE_DEFAULT_USERS.sql` in Supabase
- Check users table: `SELECT * FROM users WHERE role IN ('admin', 'security');`

### "Invalid password"
- Password is case-sensitive
- Try: `admin123` (lowercase)

### Backend not connecting
- Make sure Django is running: `python manage.py runserver 0.0.0.0:3001`
- Check backend status indicator (bottom-right)

---

**Ready to use!** Run the SQL file and start logging in! 🎉
