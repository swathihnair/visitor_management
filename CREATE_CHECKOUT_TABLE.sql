-- Create checkout table to track visitor exits
CREATE TABLE IF NOT EXISTS checkouts (
    id BIGSERIAL PRIMARY KEY,
    visitor_id INTEGER NOT NULL,
    visitor_name TEXT NOT NULL,
    company TEXT NOT NULL,
    purpose TEXT,
    checked_in_at TIMESTAMPTZ,
    checked_out_at TIMESTAMPTZ DEFAULT NOW(),
    duration_minutes INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_checkouts_visitor_id ON checkouts(visitor_id);
CREATE INDEX IF NOT EXISTS idx_checkouts_company ON checkouts(company);
CREATE INDEX IF NOT EXISTS idx_checkouts_checked_out_at ON checkouts(checked_out_at);

-- Enable Row Level Security
ALTER TABLE checkouts ENABLE ROW LEVEL SECURITY;

-- Create policies for checkouts table
DROP POLICY IF EXISTS "Allow all operations" ON checkouts;
CREATE POLICY "Allow all operations" ON checkouts FOR ALL USING (true) WITH CHECK (true);

-- Verify table was created
SELECT 'Checkouts table created successfully!' AS status;
