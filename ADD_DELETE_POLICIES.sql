-- Add DELETE policies for all tables
DROP POLICY IF EXISTS "Allow delete" ON companies;
DROP POLICY IF EXISTS "Allow delete" ON buildings;
DROP POLICY IF EXISTS "Allow delete" ON registrations;

CREATE POLICY "Allow delete" ON companies FOR DELETE USING (true);
CREATE POLICY "Allow delete" ON buildings FOR DELETE USING (true);
CREATE POLICY "Allow delete" ON registrations FOR DELETE USING (true);
