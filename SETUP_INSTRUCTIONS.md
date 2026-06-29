# Setup Instructions

## Quick Setup (Automatic)

### Step 1: Setup Database Tables

Run this command to automatically create all tables:

```bash
python backend/setup_database.py
```

This will:
- Create all required tables (registrations, companies, buildings, users, notifications)
- Set up Row Level Security policies
- Test table accessibility

**If automatic setup fails**, manually run the SQL from `CREATE_TABLES.sql` in Supabase SQL Editor.

### Step 2: Start the Backend

```bash
python backend/main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:3001
```

### Step 3: Start the Frontend

```bash
npm run dev
```

Visit: http://localhost:4321

---

## Features Implemented

### ✅ Automatic Table Creation
- Run `python backend/setup_database.py` to create all tables automatically
- No manual SQL needed (but available in `CREATE_TABLES.sql` as backup)

### ✅ Notification System
When a visitor registers:
1. **Security users** get notified
2. **Company Admin users** get notified
3. Notifications show:
   - Visitor name
   - Visitor company
   - Time of entry
   - Read/unread status

### ✅ Role-Based Dashboards
- **Admin**: Add companies, buildings, view reports
- **Company Admin**: View visitor reports grouped by date
- **Security**: View all visitor entries in real-time

---

## Database Tables

### 1. `registrations`
Stores visitor check-ins
- name, company, proposal, photo, created_at

### 2. `companies`
Registered companies
- name, created_at

### 3. `buildings`
Registered buildings
- name, address, created_at

### 4. `users`
System users (admin, security, company-admin)
- name, email, password, role, company_id, created_at

### 5. `notifications`
Real-time notifications for security and company admins
- user_id, visitor_name, visitor_company, message, is_read, created_at

---

## API Endpoints

### Registrations
- `POST /api/register` - Register new visitor (creates notifications)
- `GET /api/registrations` - Get all registrations

### Companies
- `POST /api/companies` - Add company
- `GET /api/companies` - Get all companies

### Buildings
- `POST /api/buildings` - Add building
- `GET /api/buildings` - Get all buildings

### Users
- `POST /api/users` - Create user account
- `GET /api/users` - Get all users

### Notifications
- `GET /api/notifications/{user_id}` - Get user notifications
- `PUT /api/notifications/{notification_id}/read` - Mark as read

---

## Troubleshooting

### "Failed to add company"
1. Make sure backend is running: `python backend/main.py`
2. Check Supabase key in `backend/.env`
3. Run: `python backend/test_connection.py` to test connection

### Tables don't exist
1. Run: `python backend/setup_database.py`
2. Or manually run SQL from `CREATE_TABLES.sql` in Supabase

### Notifications not working
1. Make sure `users` and `notifications` tables exist
2. Create user accounts with role "security" or "company-admin"
3. Check backend logs for notification creation

---

## Next Steps

1. ✅ Run `python backend/setup_database.py`
2. ✅ Start backend: `python backend/main.py`
3. ✅ Start frontend: `npm run dev`
4. ✅ Sign up with different roles to test
5. ✅ Register a visitor to see notifications

Enjoy your visitor management system! 🎉
