-- Add email, phone, and password columns to registrations table
-- Run this in Supabase SQL Editor

ALTER TABLE registrations 
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS password TEXT;

-- Add index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
