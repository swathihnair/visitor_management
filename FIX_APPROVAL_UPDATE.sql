-- Fix approval issue by adding UPDATE policy
-- Run this in Supabase SQL Editor to allow status updates

-- Add missing columns if not exists
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS qr_expiry TIMESTAMPTZ;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ;

-- Drop existing UPDATE policy if any
DROP POLICY IF EXISTS "Allow update" ON registrations;

-- Create UPDATE policy to allow status changes
CREATE POLICY "Allow update" ON registrations 
FOR UPDATE 
USING (true) 
WITH CHECK (true);

-- Verify the policy was created
SELECT * FROM pg_policies WHERE tablename = 'registrations' AND policyname = 'Allow update';
