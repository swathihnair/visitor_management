# Quick Start Guide

## 🚀 Start the Application

### Windows Users:

**Option 1: Double-click the batch file**
```
START_BACKEND.bat
```

**Option 2: Manual start**
```bash
# Terminal 1 - Backend
python backend/main.py

# Terminal 2 - Frontend  
npm run dev
```

### The backend MUST be running first!

---

## ✅ Checklist

Before using the app, make sure:

1. ✅ **Supabase tables created**
   - Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new
   - Copy SQL from `SIMPLE_SETUP.sql`
   - Click "Run"

2. ✅ **Supabase key added**
   - Check `backend/.env` has your anon key
   - Key should start with `eyJ...` (very long)

3. ✅ **Backend running**
   - Run: `python backend/main.py`
   - Should see: "Uvicorn running on http://0.0.0.0:3001"

4. ✅ **Frontend running**
   - Run: `npm run dev`
   - Visit: http://localhost:4321

---

## 🔴 Troubleshooting "Not Found" Error

This error means the backend isn't running. Fix it:

### Step 1: Check if backend is running
```bash
python backend/main.py
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:3001
INFO:     Application startup complete.
```

### Step 2: Test backend manually
Open browser: http://localhost:3001

Should show:
```json
{"message":"Backend API is running","status":"ok"}
```

### Step 3: Check for errors
If you see errors like:
- `ModuleNotFoundError` → Run: `pip install -r backend/requirements.txt`
- `Connection refused` → Backend isn't running
- `404 Not Found` → Wrong URL or endpoint doesn't exist

---

## 📊 Backend Status Indicator

The app now shows a status indicator in the bottom-right:
- 🟢 **Green**: Backend is online and working
- 🔴 **Red**: Backend is offline - click to retry
- ⚪ **Gray**: Checking connection...

---

## 🎯 Common Issues

### "Failed to add company: Not Found"
**Solution**: Start the backend first!
```bash
python backend/main.py
```

### "Cannot connect to server"
**Solution**: 
1. Make sure backend is running
2. Check it's on port 3001
3. Try: http://localhost:3001 in browser

### "Failed to save registration"
**Solution**:
1. Run SQL from `SIMPLE_SETUP.sql` in Supabase
2. Check Supabase key in `backend/.env`
3. Run: `python backend/test_connection.py`

---

## 📝 Summary

**Always start in this order:**
1. Backend first: `python backend/main.py`
2. Frontend second: `npm run dev`
3. Check status indicator is green
4. Start using the app!

Need help? Check the backend terminal for error messages.
