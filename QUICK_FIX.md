# ⚡ QUICK FIX - Get Your System Working Now!

## 🎯 The 3 Problems You Have:

### 1️⃣ WRONG Supabase Key ❌
Your `backend/.env` has the wrong key type.

**Fix:** 
- Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/settings/api
- Copy the **"anon"** key (starts with `eyJ`, 200+ chars)
- Paste it in `backend/.env` replacing `YOUR_ANON_KEY_HERE`

---

### 2️⃣ Missing Database Tables ❌
Tables `users` and `notifications` don't exist.

**Fix:**
- Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new
- Copy ALL SQL from `SIMPLE_SETUP.sql`
- Paste and click "Run"

---

### 3️⃣ Backend Not Running ❌
You're getting "Not Found" errors.

**Fix:**
```bash
python backend/main.py
```
Keep this terminal open!

---

## ✅ Test It Works:

```bash
python backend/test_connection.py
```

Should show all green checkmarks ✅

---

## 🚀 Start Using:

**Terminal 1:**
```bash
python backend/main.py
```

**Terminal 2:**
```bash
npm run dev
```

**Visit:** http://localhost:4321

---

## 🎨 UI Improvements Added:

✅ Backend status indicator (green/red dot bottom-right)
✅ Better error messages with fix instructions
✅ Live company/building lists that auto-refresh
✅ Improved styling and layout

---

**Need more help?** Read `FIX_YOUR_SETUP.md` or `SETUP_GUIDE.md`
