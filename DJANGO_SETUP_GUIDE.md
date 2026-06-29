# Django Setup Guide - Virtual Environment

## Current Status

⚠️ **Currently**: Django packages are installed **globally** (not in a virtual environment)

✅ **Recommended**: Use a virtual environment for better isolation and dependency management

---

## What is a Virtual Environment?

A virtual environment is an isolated Python environment that:
- Keeps project dependencies separate from system Python
- Prevents version conflicts between projects
- Makes it easy to replicate the environment on other machines
- Is a Python best practice

---

## Setup Options

### Option 1: Use Current Global Installation (What We Have Now)

**Pros:**
- ✅ Already working
- ✅ No additional setup needed
- ✅ Simple for single-project setups

**Cons:**
- ❌ Packages installed globally
- ❌ Can conflict with other Python projects
- ❌ Not best practice

**To use:**
```bash
cd backend
python manage.py runserver 0.0.0.0:3001
```

---

### Option 2: Create Virtual Environment (Recommended)

**Pros:**
- ✅ Isolated dependencies
- ✅ Best practice
- ✅ No conflicts with other projects
- ✅ Easy to replicate

**Cons:**
- ⚠️ Requires initial setup
- ⚠️ Must activate venv each time

---

## How to Set Up Virtual Environment

### Quick Setup (Using Batch File)

```bash
cd backend
SETUP_VENV.bat
```

This will:
1. Create virtual environment in `backend/venv/`
2. Activate it
3. Install all requirements

### Manual Setup (Step by Step)

**1. Create virtual environment:**
```bash
cd backend
python -m venv venv
```

**2. Activate virtual environment:**

*On Windows:*
```bash
venv\Scripts\activate
```

*On Mac/Linux:*
```bash
source venv/bin/activate
```

**3. Install packages:**
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**4. Apply migrations:**
```bash
python manage.py migrate
```

---

## Running Django with Virtual Environment

### Option 1: Using Batch File
```bash
cd backend
START_DJANGO_VENV.bat
```

### Option 2: Manual Commands
```bash
cd backend
venv\Scripts\activate          # Activate venv
python manage.py runserver 0.0.0.0:3001
```

You'll know the venv is active when you see `(venv)` in your terminal:
```
(venv) D:\sec\backend>
```

---

## Deactivating Virtual Environment

When you're done working:
```bash
deactivate
```

---

## Current Django Project Structure

```
backend/
├── venv/                    # Virtual environment (after setup)
├── config/                  # Django project settings
│   ├── __init__.py
│   ├── settings.py         # Main configuration
│   ├── urls.py             # URL routing
│   ├── wsgi.py             # WSGI server
│   └── asgi.py             # ASGI server
├── api/                     # API application
│   ├── __init__.py
│   ├── apps.py             # App config
│   ├── views.py            # API endpoints
│   └── urls.py             # API routes
├── manage.py                # Django CLI
├── requirements.txt         # Dependencies
├── .env                     # Environment variables
├── .gitignore              # Git ignore rules
├── SETUP_VENV.bat          # Setup virtual environment
├── START_DJANGO_VENV.bat   # Run with venv
└── START_DJANGO.bat        # Run without venv (current)
```

---

## Django Configuration Files

### 1. `config/settings.py`
Main configuration file containing:
- `INSTALLED_APPS` - Django apps including our `api` app
- `MIDDLEWARE` - Including CORS middleware
- `DATABASES` - SQLite for Django admin (Supabase for data)
- `CORS_ALLOW_ALL_ORIGINS = True` - Frontend can connect
- `SUPABASE_URL` and `SUPABASE_ANON_KEY` - From .env

### 2. `config/urls.py`
Root URL configuration:
```python
urlpatterns = [
    path('admin/', admin.site.urls),  # Django admin
    path('api/', include('api.urls')),  # Our API
]
```

### 3. `api/urls.py`
API endpoints mapping:
- `/api/register` → `views.register`
- `/api/companies` → `views.get_companies` / `views.add_company`
- `/api/users/login` → `views.login_user`
- etc.

### 4. `api/views.py`
All API logic (655 lines):
- Uses `@api_view` decorator
- Returns `Response` objects
- Calls Supabase REST API via httpx
- Handles errors with proper status codes

---

## Dependencies Explained

```
Django==4.2.7              # Main framework
djangorestframework==3.14.0  # API framework
django-cors-headers==4.3.1   # CORS support
httpx>=0.28.1               # HTTP client for Supabase
python-dotenv==1.0.0        # Load .env files
```

---

## Key Django Concepts Used

### 1. Django Apps
- Created `api` app for all endpoints
- Registered in `INSTALLED_APPS`

### 2. Django REST Framework
- `@api_view(['GET', 'POST'])` - Define HTTP methods
- `Response()` - Return JSON responses
- `status.HTTP_*` - Standard status codes

### 3. Settings
- `settings.py` - Central configuration
- Environment variables via `python-dotenv`
- CORS enabled for frontend

### 4. URL Routing
- `config/urls.py` - Root routes
- `api/urls.py` - API routes
- Pattern matching with path parameters

---

## Comparison: FastAPI vs Django

| Feature | FastAPI (Before) | Django (Now) |
|---------|------------------|--------------|
| Framework | FastAPI | Django + DRF |
| Server | Uvicorn | Django dev server |
| Routes | `@app.get("/")` | `@api_view(['GET'])` |
| Response | `return {}` | `Response({})` |
| CORS | FastAPI middleware | django-cors-headers |
| Admin | No built-in | Django admin available |
| ORM | No ORM | Django ORM (not used) |
| Structure | Single file | App-based |
| Auto Docs | Yes (OpenAPI) | No (can add) |

---

## Advantages of Current Setup

✅ **Django** - Battle-tested, enterprise-ready  
✅ **Django REST Framework** - Powerful API toolkit  
✅ **Structured** - Clean separation of concerns  
✅ **Scalable** - Easy to add more apps  
✅ **Admin Panel** - Built-in (if needed)  
✅ **Community** - Huge ecosystem  
✅ **Same API** - Frontend unchanged  

---

## Environment Variables

Located in `backend/.env`:
```
SUPABASE_URL=https://zpnuplktfnbufdqxmmrg.supabase.co
SUPABASE_ANON_KEY=your_key_here
```

Loaded in `config/settings.py`:
```python
from dotenv import load_dotenv
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
```

---

## Common Django Commands

```bash
# Start server
python manage.py runserver 0.0.0.0:3001

# Apply migrations
python manage.py migrate

# Create superuser (for admin panel)
python manage.py createsuperuser

# Check for issues
python manage.py check

# Open Python shell with Django
python manage.py shell

# Show all commands
python manage.py help
```

---

## Should You Switch to Virtual Environment?

### Keep Global Installation If:
- ✅ You only have this one Python project
- ✅ It's working fine
- ✅ You want simplicity

### Switch to Virtual Environment If:
- ✅ You work on multiple Python projects
- ✅ You want best practices
- ✅ You'll deploy this somewhere
- ✅ You want clean dependency management

---

## Migration to Virtual Environment (No Data Loss)

If you decide to use venv:

1. **Stop current server** (Ctrl+C)

2. **Run setup:**
   ```bash
   cd backend
   SETUP_VENV.bat
   ```

3. **Start with venv:**
   ```bash
   START_DJANGO_VENV.bat
   ```

4. **Everything keeps working!**
   - Database: Still Supabase (no change)
   - Code: Identical
   - API: Same endpoints
   - Data: No loss

The only difference: packages now in `backend/venv/` instead of global Python.

---

## Recommendation

For learning/single project: **Current setup is fine** ✅

For professional development: **Use virtual environment** 🏆

---

## Quick Reference Card

```bash
# WITHOUT VENV (current)
cd backend
python manage.py runserver 0.0.0.0:3001

# WITH VENV (recommended)
cd backend
venv\Scripts\activate
python manage.py runserver 0.0.0.0:3001
deactivate  # when done
```

---

**Your Django backend is properly configured and working! Whether you use a virtual environment or not, the functionality is identical.** 🎉
