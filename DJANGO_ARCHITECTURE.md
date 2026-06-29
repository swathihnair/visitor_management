\Scripts\activate
python manage.py runserver 0.0.0.0:3001
deactivate

# Setup virtual environment
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Other useful commands
python manage.py migrate        # Apply migrations
python manage.py check          # Check for issues
python manage.py shell          # Interactive shell
python manage.py createsuperuser # Create admin user
```

---

**Your Django backend is properly structured and follows best practices!** 🎉
.0
django-cors-headers==4.3.1
httpx>=0.28.1
python-dotenv==1.0.0
```

---

## Advantages of Django Setup

✅ **Modular** - Apps separate concerns  
✅ **Scalable** - Easy to add features  
✅ **Standard** - Industry best practices  
✅ **Admin Panel** - Built-in (if needed)  
✅ **ORM** - Can add models easily  
✅ **Security** - CSRF, XSS protection  
✅ **Community** - Huge ecosystem  

---

## Quick Commands Reference

```bash
# Start server
python manage.py runserver 0.0.0.0:3001

# With virtual environment
venv``python
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    # ...
    'rest_framework',    # Django REST Framework
    'corsheaders',       # CORS support
    'api',               # Our API app
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # CORS
    # ...
]

CORS_ALLOW_ALL_ORIGINS = True  # Allow frontend

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
```

### `requirements.txt`
```
Django==4.2.7
djangorestframework==3.14────────────────────────────┘
```

---

## Key Files Explained

### `manage.py`
Django's command-line utility:
```python
#!/usr/bin/env python
import os
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

from django.core.management import execute_from_command_line
execute_from_command_line(sys.argv)
```

Usage:
```bash
python manage.py runserver   # Start server
python manage.py migrate      # Run migrations
python manage.py shell        # Python shell
```

### `config/settings.py`
`14.0                 │
│  │   └── httpx 0.28.1               │
│  └── Uses own packages ↑            │
│                                     │
│  ✅ Isolated dependencies           │
│  ✅ No version conflicts            │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Project 2 (D:\other\)              │
│  ├── venv\                          │
│  │   ├── Django 5.0                 │
│  │   └── Different versions         │
│  └── Independent environment        │
└─────────   │
│  ❌ All projects share packages     │
│  ❌ Version conflicts possible      │
└─────────────────────────────────────┘
```

### WITH Virtual Environment (Recommended)

```
┌─────────────────────────────────────┐
│  System Python (C:\Python\)         │
│  └── (Clean, minimal)               │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Project 1 (D:\sec\backend)         │
│  ├── venv\                          │
│  │   ├── Django 4.2.7               │
│  │   ├── DRF 3.
┌─────────────────────────────────────┐
│  System Python (C:\Python\)         │
│  ├── Django                         │
│  ├── DRF                            │
│  └── httpx                          │
│      ↑                               │
│      │ Uses these packages          │
│      │                               │
│  ┌──────────────────┐               │
│  │ Your Project     │               │
│  │ (D:\sec\backend) │               │
│  └──────────────────┘               │
│                                  equest/Response classes

---

## Virtual Environment Comparison

### WITHOUT Virtual Environment (Current)

```. Views (`api/views.py`)
- Handle HTTP requests
- Use `@api_view` decorator
- Return `Response` objects
- Call Supabase API

Example:
```python
@api_view(['GET'])
def get_companies(request):
    with httpx.Client() as client:
        response = client.get(
            f"{SUPABASE_URL}/rest/v1/companies",
            headers=get_headers()
        )
        return Response(response.json())
```

### 4. Django REST Framework
- Provides `@api_view` decorator
- Handles JSON serialization
- Standard HTTP status codes
- R = [
    path('register', views.register),           # /api/register
    path('companies', views.get_companies),     # /api/companies
    path('users/login', views.login_user),      # /api/users/login
]
```

### 3│
└── venv/                     # 🔒 Virtual environment (optional)
    ├── Scripts/activate.bat
    └── Lib/site-packages/
```

---

## How Django Works

### 1. Settings (`config/settings.py`)
- Central configuration file
- Defines installed apps, middleware, database
- Loads environment variables
- Configures CORS

### 2. URL Routing (`config/urls.py` + `api/urls.py`)
```python
# config/urls.py
urlpatterns = [
    path('api/', include('api.urls')),  # Forward /api/* to api app
]

# api/urls.py
urlpatternsurls.py               # 🔗 API URL routing
│       ├── path('register', views.register)
│       ├── path('companies', views.get_companies)
│       └── ... (all routes)
│
├── manage.py                  # 🔧 Django CLI
│   ├── runserver             # - Start dev server
│   ├── migrate               # - Apply migrations
│   └── ... (commands)
│
├── requirements.txt           # 📦 Dependencies
├── .env                       # 🔐 Environment variables
├── db.sqlite3                # 💾 Local DB (for Django admin)
               # API Application
│   ├── __init__.py
│   ├── apps.py               # App configuration
│   │
│   ├── views.py              # 🎯 API Logic (655 lines)
│   │   ├── register()        # - POST /api/register
│   │   ├── get_companies()   # - GET /api/companies
│   │   ├── approve_registration() # - POST /api/registrations/approve
│   │   ├── checkin_visitor() # - POST /api/registrations/checkin
│   │   ├── checkout_visitor()# - POST /api/registrations/checkout
│   │   └── ... (all endpoints)
│   │
│   └── i.urls'))
│   │
│   ├── wsgi.py               # 🚀 WSGI server entry
│   └── asgi.py               # 🚀 ASGI server entry
│
├── api/        backend/
│
├── config/                    # Django Project Configuration
│   ├── __init__.py           # Makes it a Python package
│   ├── settings.py           # 📋 Main settings
│   │   ├── INSTALLED_APPS    # - Registered apps
│   │   ├── MIDDLEWARE        # - CORS, security
│   │   ├── DATABASES         # - SQLite (for admin)
│   │   ├── SUPABASE_URL      # - From .env
│   │   └── SUPABASE_ANON_KEY # - From .env
│   │
│   ├── urls.py               # 🔗 Root URL routing
│   │   └── path('api/', include('ap
   │
   │  JSON response
   │
   ▼
10. Display in UI
```

---

## Project Structure Explained

```
   │
   │  URL: /api/companies
   │
   ▼
4. config/urls.py
   │
   │  path('api/', include('api.urls'))
   │
   ▼
5. api/urls.py
   │
   │  path('companies', views.get_companies)
   │
   ▼
6. api/views.py
   │
   │  @api_view(['GET'])
   │  def get_companies(request):
   │      response = httpx.get(SUPABASE_URL + '/companies')
   │      return Response(response.json())
   │
   ▼
7. Supabase API
   │
   │  SELECT * FROM companies
   │
   ▼
8. PostgreSQL Database
   │
   │  Returns data
   │
   ▼
9. Back to Frontend─ httpx\
├── config\
├── api\
└── manage.py
    └── Uses venv packages ↑
```

---

## Django Request Flow

```
1. Browser Request
   │
   │  http://localhost:4321/api/companies
   │
   ▼
2. Frontend (Astro)
   │
   │  fetch('http://localhost:3001/api/companies')
   │
   ▼
3. Django Server (Port 3001)
ly
    ├── djangorestframework\
    ├── httpx\
    └── ... (all system-wide)

D:\sec\backend\
├── config\
├── api\
└── manage.py
    └── Uses global packages ↑
```

### Recommended: Virtual Environment ✅

```
D:\sec\backend\
├── venv\                    ← Isolated environment
│   ├── Scripts\
│   │   ├── python.exe       ← Project-specific Python
│   │   └── activate.bat     ← Activation script
│   └── Lib\site-packages\
│       ├── django\          ← Isolated packages
│       ├── djangorestframework\
│       └─      ┌──────────────┐          │
│                          │  Supabase    │          │
│                          │ (PostgreSQL) │          │
│                          └──────────────┘          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Django Installation Status

### Current: Global Installation ❌ (Not Recommended)

```
C:\Python\
├── python.exe
└── Lib\site-packages\
    ├── django\          ← Installed global│   Backend    │        │
│  │   (Astro)    │◄───────►│  (Django)    │        │
│  │  Port 4321   │   HTTP  │  Port 3001   │        │
│  └──────────────┘         └──────┬───────┘        │
│                                   │                 │
│                                   │ HTTP REST API   │
│                                   ▼                 │
│                    ─────────────────┐
│         VISITOR MANAGEMENT SYSTEM                   │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐         ┌──────────────┐        │
│  │   Frontend   │         ent Setup Overview

```
┌────────────────────────────────────# Django Backend Architecture

## Curr