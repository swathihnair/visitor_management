-- Run this SQL in your Supabase SQL Editor
-- Go to: https://supabase.com/dashboard/project/zpnuplktfnbufdqxmmrg/sql/new

-- 1. Create registrations table
CREATE TABLE IF NOT EXISTS registrations (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  proposal TEXT NOT NULL,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create buildings table
CREATE TABLE IF NOT EXISTS buildings (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  company_id INTEGER REFERENCES companies(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  visitor_name TEXT NOT NULL,
  visitor_company TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Enable Row Level Security
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 7. Create policies for registrations
DROP POLICY IF EXISTS "Allow public inserts" ON registrations;
DROP POLICY IF EXISTS "Allow public reads" ON registrations;

CREATE POLICY "Allow public inserts" ON registrations
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON registrations
  FOR SELECT TO anon USING (true);

-- 8. Create policies for companies
DROP POLICY IF EXISTS "Allow public inserts" ON companies;
DROP POLICY IF EXISTS "Allow public reads" ON companies;

CREATE POLICY "Allow public inserts" ON companies
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON companies
  FOR SELECT TO anon USING (true);

-- 9. Create policies for buildings
DROP POLICY IF EXISTS "Allow public inserts" ON buildings;
DROP POLICY IF EXISTS "Allow public reads" ON buildings;

CREATE POLICY "Allow public inserts" ON buildings
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON buildings
  FOR SELECT TO anon USING (true);

-- 10. Create policies for users
DROP POLICY IF EXISTS "Allow public inserts" ON users;
DROP POLICY IF EXISTS "Allow public reads" ON users;

CREATE POLICY "Allow public inserts" ON users
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON users
  FOR SELECT TO anon USING (true);

-- 11. Create policies for notifications
DROP POLICY IF EXISTS "Allow public inserts" ON notifications;
DROP POLICY IF EXISTS "Allow public reads" ON notifications;
DROP POLICY IF EXISTS "Allow public updates" ON notifications;

CREATE POLICY "Allow public inserts" ON notifications
  FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Allow public reads" ON notifications
  FOR SELECT TO anon USING (true);

CREATE POLICY "Allow public updates" ON notifications
  FOR UPDATE TO anon USING (true);

-- Done! Your tables are ready with notification system.
