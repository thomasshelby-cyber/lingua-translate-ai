-- Add connection_code column to telegram_users
ALTER TABLE telegram_users ADD COLUMN IF NOT EXISTS connection_code text;
ALTER TABLE telegram_users ADD COLUMN IF NOT EXISTS linked_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for connection code lookups
CREATE INDEX IF NOT EXISTS idx_telegram_users_code ON telegram_users(connection_code);
CREATE INDEX IF NOT EXISTS idx_telegram_users_linked ON telegram_users(linked_user_id);

-- Update RLS policies to allow the bot to read/write
DROP POLICY IF EXISTS "select_telegram_by_code" ON telegram_users;
CREATE POLICY "select_telegram_by_code" ON telegram_users FOR SELECT
  TO anon USING (true);

DROP POLICY IF EXISTS "update_telegram_by_code" ON telegram_users;
CREATE POLICY "update_telegram_by_code" ON telegram_users FOR UPDATE
  TO anon USING (true) WITH CHECK (true);

-- Allow inserting by service role / bot
DROP POLICY IF EXISTS "insert_telegram" ON telegram_users;
CREATE POLICY "insert_telegram" ON telegram_users FOR INSERT
  TO anon WITH CHECK (true);

-- Messages policies
DROP POLICY IF EXISTS "select_telegram_msgs_all" ON telegram_messages;
CREATE POLICY "select_telegram_msgs_all" ON telegram_messages FOR SELECT
  TO anon USING (true);

DROP POLICY IF EXISTS "insert_telegram_msgs" ON telegram_messages;
CREATE POLICY "insert_telegram_msgs" ON telegram_messages FOR INSERT
  TO anon WITH CHECK (true);
