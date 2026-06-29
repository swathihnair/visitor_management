# ⚠️ FIX YOUR SETUP - 3 Critical Issues

## 🔴 Issue #1: WRONG Supabase Key (MOST IMPORTANT!)

### The Problem:
Your `backend/.env` file has the **WRONG** key type. You have a "publishable" key, but you need the **"anon"** key.

### How to Fix:

**Step 1:** Go to this URL:
```
https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/settings/api
```

**Step 2:** Look for the section called **"Project API keys"**

**Step 3:** Find the key that says **"anon"** or **"public"** (NOT "publishable")
- It will be VERY LONG (200+ characters)
- It starts with `eyJ`
- Example: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6...` (much longer)

**Step 4:** Copy the ENTIRE key (all 200+ characters)

**Step 5:** Open `backend/.env` in your editor

**Step 6:** Replace the line with your new key:
```env
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...PASTE_YOUR_FULL_KEY_HERE
```

**Step 7:** Save the file

---

## 🔴 Issue #2: Database Tables Don't Exist

### The Problem:
The tables `users` and `notifications` don't exist in your Supabase database.

### How to Fix:

**Step 1:** Open Supabase SQL Editor:
```
https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new
```

**Step 2:** Open the file `SIMPLE_SETUP.sql` in your project

**Step 3:** Copy **ALL** the SQL code from that file

**Step 4:** Paste it into the Supabase SQL Editor

**Step 5:** Click the **"Run"** button (or press Ctrl+Enter)

**Step 6:** You should see: "Tables created successfully!"

**Step 7:** Verify tables exist by going to:
```
https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/editor
```

You should see these tables:
- ✅ registrations
- ✅ companies
- ✅ buildings
- ✅ users
- ✅ notifications

---

## 🔴 Issue #3: Backend Not Running

### The Problem:
When you try to add a company, you get "Failed to add company: Not Found" because the backend server is not running.

### How to Fix:

**Step 1:** Open a terminal/command prompt

**Step 2:** Navigate to your project:
```bash
cd D:\sec
```

**Step 3:** Start the backend:
```bash
python backend/main.py
```

**Step 4:** You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:3001
INFO:     Application startup complete.
```

**Step 5:** **KEEP THIS TERMINAL OPEN!** Don't close it.

**Step 6:** Open a NEW terminal for the frontend:
```bash
npm run dev
```

---

## ✅ Test Everything Works

After fixing all 3 issues, run this test:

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

All checks passed! Your setup is correct.
```

---

## 🎯 Quick Checklist

Fix these in order:

1. [ ] Get correct anon key from Supabase (starts with `eyJ`)
2. [ ] Update `backend/.env` with the correct key
3. [ ] Run `SIMPLE_SETUP.sql` in Supabase SQL Editor
4. [ ] Verify tables exist in Supabase
5. [ ] Start backend: `python backend/main.py`
6. [ ] Keep backend terminal open
7. [ ] Start frontend: `npm run dev` (in NEW terminal)
8. [ ] Check backend status indicator is GREEN in UI
9. [ ] Test: Try adding a company

---

## 🆘 If You Still Have Problems

### Error: "ModuleNotFoundError"
```bash
pip install -r backend/requirements.txt
```

### Error: "Visual C++ required"
Download from: https://visualstudio.microsoft.com/visual-cpp-build-tools/

### Backend status shows RED
- Make sure you ran `python backend/main.py`
- Check the terminal for error messages
- Make sure port 3001 is not in use

### Still getting "Not Found" errors
1. Check backend terminal is running
2. Visit http://localhost:3001 in browser
3. Should show: `{"message":"Backend API is running","status":"ok"}`
4. If not, check for errors in terminal

---

## 📞 Need More Help?

Read the complete guide: `SETUP_GUIDE.md`

Or check the quick start: `README_START_HERE.md`
