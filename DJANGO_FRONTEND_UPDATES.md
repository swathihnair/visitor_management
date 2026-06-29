# Frontend Updates for Django Backend

## Changes Made

All references to the old FastAPI backend (`python backend/main.py`) have been updated to use the new Django backend.

---

## Files Updated

### 1. `src/components/BackendStatus.tsx`
**Before:**
```typescript
fetch('http://localhost:3001/')  // Checked root endpoint
```
Error message: `"Run: python backend/main.py"`

**After:**
```typescript
fetch('http://localhost:3001/api/')  // Checks Django API endpoint
```
Error message: `"Run: backend\START_DJANGO.bat"`

**Why:** Django doesn't have a root `/` endpoint, only `/api/`. Now checks the correct endpoint.

---

### 2. `src/components/AdminDashboard.tsx`
**Before:**
```javascript
alert('Backend is running (python backend/main.py)')
alert('Start the backend: python backend/main.py')
```

**After:**
```javascript
alert('Backend is running (START_DJANGO.bat)')
alert('Start the backend: START_DJANGO.bat')
```

**Why:** Updated error messages to show correct Django startup command.

---

### 3. `package.json`
**Before:**
```json
{
  "scripts": {
    "server": "python backend/main.py",
    "server:dev": "cd backend && uvicorn main:app --reload --port 3001"
  }
}
```

**After:**
```json
{
  "scripts": {
    "server": "cd backend && START_DJANGO.bat",
    "server:dev": "cd backend && python manage.py runserver 0.0.0.0:3001"
  }
}
```

**Why:** Updated npm scripts to use Django commands instead of FastAPI/Uvicorn.

---

## Backend Status Indicator

The backend status indicator (green/red dot in bottom-right) now:

✅ **Checks** `http://localhost:3001/api/` (Django endpoint)  
✅ **Shows** correct startup command if offline  
✅ **Updates** every 10 seconds automatically  

### Status States:

1. **Checking**: Gray spinner - "Checking backend..."
2. **Online**: Green dot - "Backend Online" 
3. **Offline**: Red warning - "Backend Offline" + instructions

---

## API Endpoints (Unchanged)

All API endpoints remain the same - no frontend code changes needed:

```
POST   /api/register
GET    /api/registrations
POST   /api/registrations/approve
POST   /api/registrations/checkin
POST   /api/registrations/checkout
GET    /api/companies
POST   /api/companies
DELETE /api/companies/<id>
GET    /api/buildings
POST   /api/buildings
POST   /api/users/login
POST   /api/users
GET    /api/checkouts
```

---

## Testing

### Test Backend Status:
1. Stop Django: Press Ctrl+C in backend terminal
2. Frontend should show: "Backend Offline" (red)
3. Start Django: `backend\START_DJANGO.bat`
4. Frontend should show: "Backend Online" (green)

### Test API Connection:
```bash
curl http://localhost:3001/api/
```

Should return:
```json
{
  "message": "Django Backend API is running",
  "status": "ok",
  "framework": "Django + Django REST Framework"
}
```

---

## New Startup Commands

### For Users:
```bash
# Start backend
backend\START_DJANGO.bat

# Start frontend
START_FRONTEND.bat

# Start both
START_ALL.bat
```

### For Developers:
```bash
# Backend with venv
cd backend
venv\Scripts\activate
python manage.py runserver 0.0.0.0:3001

# Frontend
npm run dev
```

---

## Error Messages Updated

### Old Messages (FastAPI):
- ❌ "Run: python backend/main.py"
- ❌ "Backend is running (python backend/main.py)"
- ❌ "Start the backend: python backend/main.py"

### New Messages (Django):
- ✅ "Run: backend\START_DJANGO.bat"
- ✅ "Backend is running (START_DJANGO.bat)"
- ✅ "Start the backend: START_DJANGO.bat"

---

## Summary

✅ Backend status indicator fixed  
✅ All error messages updated  
✅ Package.json scripts updated  
✅ No breaking changes to API  
✅ Frontend works seamlessly with Django  

**Everything is working correctly now!** The frontend properly detects and communicates with the Django backend.
