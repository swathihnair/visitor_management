# Supabase Setup Instructions

## 1. Your Supabase Project
- URL: https://zpnuplktfnbufdqxmmrg.supabase.co

## 2. Create Database Tables
Run this SQL in your Supabase SQL Editor:

```sql
-- Registrations table
CREATE TABLE registrations (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  proposal TEXT NOT NULL,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Companies table
CREATE TABLE companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Buildings table
CREATE TABLE buildings (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;

-- Create policies for registrations
CREATE POLICY "Allow public inserts" ON registrations
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON registrations
  FOR SELECT TO anon USING (true);

-- Create policies for companies
CREATE POLICY "Allow public inserts" ON companies
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON companies
  FOR SELECT TO anon USING (true);

-- Create policies for buildings
CREATE POLICY "Allow public inserts" ON buildings
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON buildings
  FOR SELECT TO anon USING (true);
```

## 3. Get Your Anon Key
- Go to Project Settings > API in Supabase
- Copy your anon/public key
- Add it to `backend/.env`:
  ```
  SUPABASE_ANON_KEY=your_key_here
  ```

## 4. Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

## 5. Run the Backend
```bash
# Option 1: Direct run
python backend/main.py

# Option 2: With auto-reload (development)
npm run server:dev
```

## 6. Run the Frontend
```bash
npm run dev
```

Your Python backend will run on http://localhost:3001 and store all registration data in Supabase!

