# Python FastAPI Backend

## Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Configure your Supabase anon key in `.env` file

3. Run the server:
```bash
# Development mode with auto-reload
uvicorn main:app --reload --port 3001

# Or directly
python main.py
```

## API Endpoints

### Registration
- `POST /api/register` - Create new registration
- `GET /api/registrations` - Get all registrations

### Items (Sample)
- `GET /api/items` - Get all items
- `GET /api/items/{id}` - Get single item
- `POST /api/items` - Create item
- `DELETE /api/items/{id}` - Delete item

## Environment Variables
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anon/public key
