# Django Backend for Visitor Management System

This backend has been converted from FastAPI to Django + Django REST Framework.

## Installation

1. **Install dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

   Or run the batch file:
   ```bash
   INSTALL_DJANGO.bat
   ```

## Running the Server

**Option 1: Using manage.py**
```bash
cd backend
python manage.py runserver 0.0.0.0:3001
```

**Option 2: Using batch file**
```bash
START_DJANGO.bat
```

The server will run on: `http://localhost:3001`

## Environment Variables

Make sure your `.env` file has:
```
SUPABASE_URL=https://zpnuplktfnbufdqxmmrg.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Project Structure

```
backend/
├── config/              # Django project settings
│   ├── settings.py     # Main settings file
│   ├── urls.py         # Root URL configuration
│   ├── wsgi.py         # WSGI configuration
│   └── asgi.py         # ASGI configuration
├── api/                # Main API app
│   ├── views.py        # All API endpoints
│   └── urls.py         # API URL routes
├── manage.py           # Django management script
├── requirements.txt    # Python dependencies
└── .env               # Environment variables
```

## API Endpoints

All endpoints are under `/api/`:

### Registrations
- `POST /api/register` - Register a new visitor
- `GET /api/registrations` - Get all registrations
- `POST /api/registrations/approve` - Approve/reject visitor
- `POST /api/registrations/checkin` - Check in a visitor
- `POST /api/registrations/checkout` - Check out a visitor

### Companies
- `GET /api/companies` - Get all companies
- `POST /api/companies` - Add a new company
- `DELETE /api/companies/<id>` - Delete a company

### Buildings
- `GET /api/buildings` - Get all buildings
- `POST /api/buildings` - Add a new building

### Users
- `POST /api/users/login` - User login
- `POST /api/users` - Create a new user

### Checkouts
- `GET /api/checkouts` - Get checkout history

## Key Features

- **Django REST Framework** for clean API design
- **CORS enabled** for frontend integration
- **Supabase REST API** integration (no local database needed)
- **Environment variable** support via python-dotenv
- **Same port (3001)** as the old FastAPI backend

## Differences from FastAPI

1. Uses Django's request/response system
2. Uses `@api_view` decorators instead of FastAPI's `@app.get/post`
3. Uses Django REST Framework's `Response` instead of FastAPI's return
4. No automatic OpenAPI docs (but can be added with drf-spectacular if needed)
5. More structured with Django's app system

## Testing the API

Visit: `http://localhost:3001/api/` to see the root endpoint

## Migration Notes

All endpoints remain the same, so the frontend requires **no changes**. The server still runs on port 3001 with the exact same API structure.
