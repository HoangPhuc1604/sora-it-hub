-- Update users table to use display_name instead of first_name and last_name

-- Add display_name column
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name VARCHAR(255);

-- Migrate existing data: combine first_name and last_name into display_name
UPDATE users 
SET display_name = CASE 
  WHEN first_name IS NOT NULL AND last_name IS NOT NULL THEN first_name || ' ' || last_name
  WHEN first_name IS NOT NULL THEN first_name
  WHEN last_name IS NOT NULL THEN last_name
  ELSE username
END 
WHERE display_name IS NULL;

-- Drop old columns (comment out if you want to keep them temporarily)
-- ALTER TABLE users DROP COLUMN IF EXISTS first_name;
-- ALTER TABLE users DROP COLUMN IF EXISTS last_name;
