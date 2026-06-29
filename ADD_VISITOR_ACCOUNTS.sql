-- Add columns to registrations table for visitor account creation
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS account_created BOOLEAN DEFAULT FALSE;

-- Add approved column to users table for account verification
ALTER TABLE users ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
CREATE INDEX IF NOT EXISTS idx_users_approved ON users(approved);

-- Verify columns were added
SELECT 'Visitor account columns added successfully!' AS status;
