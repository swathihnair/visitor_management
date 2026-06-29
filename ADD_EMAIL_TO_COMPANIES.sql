-- Add email column to companies table
ALTER TABLE companies ADD COLUMN IF NOT EXISTS email TEXT;
