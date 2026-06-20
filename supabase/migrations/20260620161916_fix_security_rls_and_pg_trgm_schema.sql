-- ─── 1. Move pg_trgm from public to extensions schema ──────────────────────
DROP EXTENSION IF EXISTS pg_trgm CASCADE;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Recreate GIN indexes (operator class resolves after extension is loaded)
CREATE INDEX IF NOT EXISTS idx_words_word_trgm       ON words USING GIN (word       gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_words_definition_trgm ON words USING GIN (definition gin_trgm_ops);

-- ─── 2. Fix telegram_users INSERT policy ────────────────────────────────────
-- Remove the unrestricted anon INSERT; authenticated users own their row.
-- Edge functions use the service_role key which bypasses RLS entirely, so
-- they do not need an anon policy to write.
DROP POLICY IF EXISTS "insert_telegram"         ON telegram_users;
DROP POLICY IF EXISTS "insert_own_telegram"     ON telegram_users;

CREATE POLICY "insert_own_telegram" ON telegram_users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── 3. Fix telegram_users UPDATE policy ────────────────────────────────────
-- Remove the unrestricted anon UPDATE (USING true / WITH CHECK true).
DROP POLICY IF EXISTS "update_telegram_by_code" ON telegram_users;
DROP POLICY IF EXISTS "update_own_telegram"     ON telegram_users;

CREATE POLICY "update_own_telegram" ON telegram_users FOR UPDATE
  TO authenticated
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── 4. Fix telegram_messages INSERT policy ─────────────────────────────────
-- Remove the unrestricted anon INSERT.
DROP POLICY IF EXISTS "insert_telegram_msgs"     ON telegram_messages;
DROP POLICY IF EXISTS "insert_own_telegram_msgs" ON telegram_messages;

CREATE POLICY "insert_own_telegram_msgs" ON telegram_messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ─── 5. Remove overly-broad anon SELECT policies ─────────────────────────────
DROP POLICY IF EXISTS "select_telegram_by_code"  ON telegram_users;
DROP POLICY IF EXISTS "select_telegram_msgs_all" ON telegram_messages;

-- Restore clean authenticated-only SELECT (idempotent)
DROP POLICY IF EXISTS "select_own_telegram"      ON telegram_users;
CREATE POLICY "select_own_telegram" ON telegram_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_telegram_msgs" ON telegram_messages;
CREATE POLICY "select_own_telegram_msgs" ON telegram_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
