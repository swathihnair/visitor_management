-- Update registrations table to use 'purpose' instead of 'proposal' and add QR expiry
ALTER TABLE registrations RENAME COLUMN proposal TO purpose;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS qr_expiry TIMESTAMPTZ;
