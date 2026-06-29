# 🚀 Complete Setup Guide - Visitor Management System

## ⚠️ CRITICAL: Fix Your Supabase Key First!

Your current key in `backend/.env` is **WRONG**. You have a "publishable" key, but you need the **"anon"** key.

### How to Get the Correct Key:

1. Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/settings/api

2. Look for **"Project API keys"** section

3. Find the key labeled **"anon"** or **"public"** (NOT "publishable")
   - It should be VERY LONG (200+ characters)
   - It should start with `eyJ`
   - Example: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (much longer)

4. Copy that ENTIRE key

5. Open `backend/.env` and replace `YOUR_ANON_KEY_HERE` with your actual key

---

## 📋 Step-by-Step Setup

### Step 1: Install Python Dependencies

```bash
pip install -r backend/requirements.txt
```

**If you get Visual C++ error:**
- Download and install: https://visualstudio.microsoft.com/visual-cpp-build-tools/
- Or use: `pip install --only-binary :all: -r backend/requirements.txt`

---

### Step 2: Create Database Tables

1. Open Supabase SQL Editor:
   ```
   https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new
   ```

2. Copy **ALL** the SQL from `SIMPLE_SETUP.sql`

3. Paste and click **"Run"**

4. Verify tables exist:
   - Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor
   - You should see: `users`, `notifications`, `registrations`, `companies`, `buildings`

---

### Step 3: Configure Supabase Key

1. Get your **anon key** (see instructions at top)

2. Edit `backend/.env`:
   ```env
   SUPABASE_URL=https://zpnuplktfnbufdqxmmrg.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...YOUR_FULL_KEY_HERE
   ```

3. Test the connection:
   ```bash
   python backend/test_connection.py
   ```

   **Expected output:**
   ```
   ✅ Backend server is running
   ✅ registrations table accessible
   ✅ companies table accessible
   ✅ buildings table accessible
   ✅ users table accessible
   ✅ notifications table accessible
   ```

---

### Step 4: Start Backend Server

**Option A - Double-click:**
- Double-click `START_BACKEND.bat`

**Option B - Command line:**
```bash
python backend/main.py
```

**You should see:**
```
INFO:     Uvicorn running on http://0.0.0.0:3001
INFO:     Application startup complete.
```

**✅ Verify:** Open http://localhost:3001 in browser
- Should show: `{"message":"Backend API is running","status":"ok"}`

**⚠️ IMPORTANT:** Keep this terminal window open! Don't close it.

---

### Step 5: Start Frontend

**Open a NEW terminal** and run:

```bash
npm install
npm run dev
```

**Visit:** http://localhost:4321

---

## 🎯 How to Use the System

### 1. Create User Accounts

First, you need to create users with different roles:

**Option A - Using Supabase UI:**
1. Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor
2. Open `users` table
3. Click "Insert row"
4. Add users with roles: `admin`, `company-admin`, `security`

**Option B - Using API (after backend is running):**
```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "admin"
  }'
```

### 2. Login

1. Go to http://localhost:4321
2. Click "Sign Up / Login"
3. Enter credentials
4. Select role: Admin, Company Admin, or Security

### 3. Admin Features

- **Add Company:** Register new companies
- **Add Building:** Register new buildings
- **View Reports:** See visitor entries grouped by date

### 4. Security Features

- View all visitor entries in real-time
- See who entered and when

### 5. Visitor Registration

1. Click the QR code on homepage
2. Fill in: Name, Company, Proposal
3. Submit
4. Redirects to thank you page

---

## 🔴 Troubleshooting

### Error: "Failed to add company: Not Found"

**Cause:** Backend is not running

**Solution:**
1. Open terminal
2. Run: `python backend/main.py`
3. Keep terminal open
4. Try again

---

### Error: "Failed to save registration"

**Causes:**
1. Wrong Supabase key
2. Tables don't exist
3. Backend not running

**Solution:**
1. Check your anon key in `backend/.env` (should start with `eyJ`)
2. Run `SIMPLE_SETUP.sql` in Supabase
3. Test: `python backend/test_connection.py`

---

### Error: "ModuleNotFoundError"

**Solution:**
```bash
pip install -r backend/requirements.txt
```

---

### Error: "Port 3001 already in use"

**Solution:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <process_id> /F

# Then restart backend
python backend/main.py
```

---

### Backend Status Shows Red

**This means backend is offline. To fix:**

1. Open terminal
2. Navigate to project: `cd D:\sec`
3. Start backend: `python backend/main.py`
4. Wait for "Application startup complete"
5. Status should turn green

---

## 🎨 UI Features

### Backend Status Indicator (Bottom-right corner)

- **Green:** Backend is online ✅
- **Red:** Backend is offline ❌ (shows instructions)
- **Gray:** Checking connection...

### Error Messages

- Clear, actionable error messages
- Step-by-step fix instructions
- Console logs for debugging

### Live Updates

- Company list updates immediately after adding
- Building list updates immediately after adding
- Reports refresh on demand

---

## 📊 Database Tables

### registrations
- Visitor check-ins
- Fields: name, company, proposal, created_at

### companies
- Registered companies
- Fields: name, created_at

### buildings
- Registered buildings
- Fields: name, address, created_at

### users
- System users (admin, security, company-admin)
- Fields: name, email, password, role, company_id

### notifications
- Visitor notifications
- Fields: user_id, visitor_name, visitor_company, message, is_read

---

## ✅ Final Checklist

Before using the system, verify:

- [ ] Python dependencies installed
- [ ] Supabase tables created (run `SIMPLE_SETUP.sql`)
- [ ] Correct anon key in `backend/.env` (starts with `eyJ`)
- [ ] Connection test passes (`python backend/test_connection.py`)
- [ ] Backend running (`python backend/main.py`)
- [ ] Frontend running (`npm run dev`)
- [ ] Backend status shows **green** in UI
- [ ] User accounts created in database

---

## 🆘 Still Need Help?

1. **Check backend terminal** for error messages
2. **Check browser console** (F12 → Console)
3. **Verify Supabase:**
   - Tables: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor
   - API Keys: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/settings/api

---

## 🎉 Success Indicators

When everything works:

✅ Backend status is green
✅ Can add companies without errors
✅ Can add buildings without errors
✅ Can register visitors
✅ Can view reports
✅ No errors in browser console
✅ No errors in backend terminal

**You're all set! Enjoy your visitor management system!** 🚀
