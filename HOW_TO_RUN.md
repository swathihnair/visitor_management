# 🚀 How to Run the Visitor Management System

## Quick Start (Easiest Way)

### Option 1: Run Everything at Once
Just double-click:
```
START_ALL.bat
```
This will start both backend and frontend automatically!

---

## Manual Start (Step by Step)

### Step 1: Start the Backend (Django)

**Option A: Using batch file**
```bash
cd backend
START_DJANGO.bat
```

**Option B: Using command**
```bash
cd backend
python manage.py runserver 0.0.0.0:3001
```

✅ Backend will run on: **http://localhost:3001**

---

### Step 2: Start the Frontend (Astro)

**Option A: Using batch file**
```bash
START_FRONTEND.bat
```

**Option B: Using npm**
```bash
npm run dev
```

✅ Frontend will run on: **http://localhost:4321**

---

## First Time Setup

### 1. Install Node Modules
```bash
npm install
```

### 2. Install Python Packages
```bash
cd backend
pip install -r requirements.txt
```

### 3. Setup Supabase Database
1. Go to https://zpnuplktfnbufdqxmmrg.supabase.co
2. Open SQL Editor
3. Run `SIMPLE_SETUP.sql` 
4. Run `FIX_APPROVAL_UPDATE.sql`
5. Run `CREATE_CHECKOUT_TABLE.sql`

### 4. Configure Environment
Make sure `backend/.env` has:
```
SUPABASE_URL=https://zpnuplktfnbufdqxmmrg.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
```

---

## Access the Application

Once both servers are running:

### 🏠 Home Page
http://localhost:4321

### 🔐 Login/Signup
http://localhost:4321

### 📋 Admin Dashboard
http://localhost:4321/admin

### 🏢 Company Admin Dashboard
http://localhost:4321/company-admin

### 🔒 Security Dashboard
http://localhost:4321/security

### 📝 Visitor Registration
http://localhost:4321/scan-form

---

## Port Configuration

| Service | Port | URL |
|---------|------|-----|
| Frontend (Astro) | 4321 | http://localhost:4321 |
| Backend (Django) | 3001 | http://localhost:3001/api/ |

---

## Troubleshooting

### Backend won't start
- Check if port 3001 is already in use
- Verify Python packages are installed: `pip install -r requirements.txt`
- Check `.env` file exists with correct Supabase credentials

### Frontend won't start
- Check if port 4321 is already in use
- Install dependencies: `npm install`
- Clear cache: `npm run dev -- --force`

### Can't connect to backend
- Make sure backend is running on port 3001
- Check Django server terminal for errors
- Verify CORS is enabled (already configured)

### Database errors
- Run SQL scripts in Supabase SQL Editor
- Check Supabase credentials in `.env`
- Verify tables exist in Supabase dashboard

---

## Stopping the Servers

- Press **Ctrl+C** in each terminal window
- Or close the terminal windows

---

## Development Workflow

### For Backend Changes
1. Stop backend (Ctrl+C)
2. Make changes to `backend/api/views.py` or other files
3. Restart: `python manage.py runserver 0.0.0.0:3001`

### For Frontend Changes
- Astro has hot-reload, changes appear automatically!
- No need to restart the server

---

## Scripts Available

| Script | Command | Description |
|--------|---------|-------------|
| Start Frontend | `npm run dev` | Start Astro dev server |
| Build Frontend | `npm run build` | Build for production |
| Preview Build | `npm run preview` | Preview production build |

---

## System Requirements

- **Node.js**: >=22.12.0
- **Python**: 3.8 or higher
- **Internet**: Required for Supabase connection

---

**Need Help?** Check the error messages in the terminal or see the troubleshooting section above.
