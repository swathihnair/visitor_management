-- Add approval status and QR code to registrations table
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS qr_code TEXT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS qr_expiry TIMESTAMPTZ;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS approved_by INTEGER;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_company ON registrations(company);

-- Add UPDATE policy to allow status changes
DROP POLICY IF EXISTS "Allow update" ON registrations;
CREATE POLICY "Allow update" ON registrations FOR UPDATE USING (true) WITH CHECK (true);
