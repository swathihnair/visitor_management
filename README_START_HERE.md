# 🚀 START HERE - Visitor Management System

## ⚠️ IMPORTANT: Read This First!

You have **3 critical issues** preventing your system from working:

1. **Wrong Supabase key** in `backend/.env` (you have "publishable", need "anon")
2. **Missing database tables** (`users` and `notifications`)
3. **Backend not running** (causing "Not Found" errors)

**Quick Fix:** See `QUICK_FIX.md` for the fastest solution!

---

## ⚡ Quick Start (3 Steps)

### Step 1: Fix Your Supabase Key ⚠️ CRITICAL!

**Your current key is WRONG!** You have a "publishable" key, but you need the "anon" key.

1. Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/settings/api

2. Find the key labeled **"anon"** or **"public"** (NOT "publishable")
   - Should be 200+ characters long
   - Should start with `eyJ`

3. Copy the ENTIRE key

4. Open `backend/.env` and replace `YOUR_ANON_KEY_HERE`:
   ```env
   SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...YOUR_FULL_KEY
   ```

---

### Step 2: Create Database Tables

1. Open Supabase SQL Editor:
   ```
   https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new
   ```

2. Copy ALL the SQL from `SIMPLE_SETUP.sql` file

3. Paste it in the SQL Editor and click **"Run"**

4. You should see: "Tables created successfully!"

5. Verify at: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor

---

### Step 3: Start Backend & Frontend

**Terminal 1 - Backend:**
```bash
cd D:\sec
python backend/main.py
```

**Keep this terminal open!** You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:3001
INFO:     Application startup complete.
```

**Terminal 2 - Frontend:**
```bash
cd D:\sec
npm run dev
```

**Visit:** http://localhost:4321

---

## ✅ Verify Everything Works

Run this test:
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

ALL CHECKS PASSED! Your setup is correct.
```

---

## 🎯 Your Issue: "Failed to add company: Not Found"

This means **the backend is NOT running**. Here's how to fix it:

### Solution:

1. **Open a NEW terminal/command prompt**

2. **Navigate to your project:**
   ```bash
   cd D:\sec
   ```

3. **Start the backend:**
   ```bash
   python backend/main.py
   ```

4. **Keep this terminal open!** Don't close it.

5. **Now try adding a company again** - it will work!

---

## 🔴 Common Errors & Solutions

### Error: "ModuleNotFoundError: No module named 'fastapi'"
**Solution:**
```bash
pip install -r backend/requirements.txt
```

### Error: "Port 3001 is already in use"
**Solution:**
```bash
# Find and kill the process using port 3001
netstat -ano | findstr :3001
taskkill /PID <process_id> /F
```

### Error: "Failed to save registration"
**Solution:**
1. Make sure you ran the SQL from `SIMPLE_SETUP.sql`
2. Check your Supabase key in `backend/.env`
3. Run test: `python backend/test_connection.py`

---

## 📊 UI Improvements Added

### 1. Backend Status Indicator
- **Green dot** (bottom-right): Backend is online ✅
- **Red warning** (bottom-right): Backend is offline ❌
  - Click refresh icon to retry connection

### 2. Better Error Messages
- Clear instructions on what went wrong
- Step-by-step fix suggestions
- Console logs for debugging

### 3. Input Validation
- Prevents empty company names
- Shows helpful alerts

---

## 🎨 Features

### Admin Dashboard
- ✅ Add companies with live list
- ✅ Add buildings with live list  
- ✅ View visitor reports grouped by date
- ✅ See registered companies on main page
- ✅ Backend status indicator

### Company Admin Dashboard
- ✅ View visitor reports by date
- ✅ Real-time notifications (when implemented)

### Security Dashboard
- ✅ View all visitor entries
- ✅ Real-time table updates
- ✅ Refresh functionality

---

## 📝 Checklist Before Using

- [ ] SQL tables created in Supabase (`SIMPLE_SETUP.sql`)
- [ ] Supabase key added to `backend/.env`
- [ ] Backend running (`python backend/main.py`)
- [ ] Frontend running (`npm run dev`)
- [ ] Backend status shows **green** in UI

---

## 🆘 Still Having Issues?

1. **Check backend terminal** for error messages
2. **Check browser console** (F12 → Console tab)
3. **Run connection test:**
   ```bash
   python backend/test_connection.py
   ```

4. **Verify Supabase:**
   - Tables exist: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor
   - Key is correct in `backend/.env`

---

## 🎉 Success!

When everything is working:
- ✅ Backend status shows green
- ✅ Can add companies without errors
- ✅ Can register visitors
- ✅ Can view reports

**Enjoy your visitor management system!** 🚀
