import os
from dotenv import load_dotenv
import httpx
import asyncio

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")

# SQL to create all tables
CREATE_TABLES_SQL = """
-- Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  proposal TEXT NOT NULL,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create buildings table
CREATE TABLE IF NOT EXISTS buildings (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  company_id INTEGER REFERENCES companies(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  visitor_name TEXT NOT NULL,
  visitor_company TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public inserts" ON registrations;
DROP POLICY IF EXISTS "Allow public reads" ON registrations;
DROP POLICY IF EXISTS "Allow public inserts" ON companies;
DROP POLICY IF EXISTS "Allow public reads" ON companies;
DROP POLICY IF EXISTS "Allow public inserts" ON buildings;
DROP POLICY IF EXISTS "Allow public reads" ON buildings;
DROP POLICY IF EXISTS "Allow public inserts" ON users;
DROP POLICY IF EXISTS "Allow public reads" ON users;
DROP POLICY IF EXISTS "Allow public inserts" ON notifications;
DROP POLICY IF EXISTS "Allow public reads" ON notifications;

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

-- Create policies for users
CREATE POLICY "Allow public inserts" ON users
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow public reads" ON users
  FOR SELECT TO anon USING (true);

-- Create policies for notifications
CREATE POLICY "Allow public inserts" ON notifications
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Allow public reads" ON notifications
  FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public updates" ON notifications
  FOR UPDATE TO anon USING (true);
"""

async def setup_database():
    print("=" * 60)
    print("SETTING UP DATABASE TABLES")
    print("=" * 60)
    print(f"Supabase URL: {SUPABASE_URL}")
    print(f"Supabase Key: {'Set ✓' if SUPABASE_KEY else 'Not Set ✗'}")
    print("=" * 60)
    
    if not SUPABASE_KEY or SUPABASE_KEY == "YOUR_SUPABASE_ANON_KEY":
        print("\n❌ ERROR: Supabase key not set!")
        print("Please add your Supabase anon key to backend/.env")
        return
    
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
    }
    
    try:
        async with httpx.AsyncClient() as client:
            print("\n📝 Creating tables...")
            
            # Execute SQL via Supabase REST API
            response = await client.post(
                f"{SUPABASE_URL}/rest/v1/rpc/exec_sql",
                json={"query": CREATE_TABLES_SQL},
                headers=headers,
                timeout=30.0
            )
            
            if response.status_code in [200, 201, 204]:
                print("✅ Tables created successfully!")
            else:
                print(f"⚠️  Response: {response.status_code}")
                print(f"Note: Tables might already exist or need manual creation")
                print(f"Please run the SQL from CREATE_TABLES.sql in Supabase SQL Editor")
            
            # Test if tables are accessible
            print("\n🔍 Testing table access...")
            
            tables = ["companies", "buildings", "registrations", "users", "notifications"]
            for table in tables:
                response = await client.get(
                    f"{SUPABASE_URL}/rest/v1/{table}?limit=1",
                    headers=headers,
                    timeout=10.0
                )
                if response.status_code == 200:
                    print(f"   ✅ {table} table accessible")
                else:
                    print(f"   ❌ {table} table not accessible - Status: {response.status_code}")
            
            print("\n" + "=" * 60)
            print("✅ DATABASE SETUP COMPLETE!")
            print("=" * 60)
            print("\nYou can now:")
            print("1. Run: python backend/main.py")
            print("2. Run: npm run dev")
            print("3. Start using the application!")
            
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        print("\nPlease manually run the SQL from CREATE_TABLES.sql")
        print("in your Supabase SQL Editor:")
        print(f"https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new")

if __name__ == "__main__":
    asyncio.run(setup_database())
