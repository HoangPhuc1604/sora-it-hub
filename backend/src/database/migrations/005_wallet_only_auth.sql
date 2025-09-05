-- Migration: Convert to wallet-only authentication
-- This migration simplifies the user table to support only wallet authentication

-- 1. Make wallet_address required and add constraints
ALTER TABLE users 
  ALTER COLUMN wallet_address SET NOT NULL,
  ADD CONSTRAINT unique_wallet_address UNIQUE (wallet_address);

-- 2. Remove email and password columns (optional - comment out if you want to keep data)
-- ALTER TABLE users DROP COLUMN email;
-- ALTER TABLE users DROP COLUMN password;
-- ALTER TABLE users DROP COLUMN auth_method;

-- 3. Make display_name required
ALTER TABLE users ALTER COLUMN display_name SET NOT NULL;

-- 4. Add default values for new wallet-only users
ALTER TABLE users ALTER COLUMN points SET DEFAULT 0;
ALTER TABLE users ALTER COLUMN level SET DEFAULT 1;
ALTER TABLE users ALTER COLUMN xp SET DEFAULT 0;

-- 5. Create index for fast wallet lookups
CREATE INDEX IF NOT EXISTS idx_users_wallet_address ON users(wallet_address);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- 6. Add updated_at trigger if not exists
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
