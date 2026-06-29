-- Add building and floor columns to companies table
ALTER TABLE companies ADD COLUMN IF NOT EXISTS building TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS floor TEXT;
