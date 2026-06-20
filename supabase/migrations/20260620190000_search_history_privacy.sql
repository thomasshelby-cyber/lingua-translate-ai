-- Add language_detected column to search_history for richer per-user private history
ALTER TABLE search_history
  ADD COLUMN IF NOT EXISTS language_detected text;

-- Composite index for efficient per-user paginated history queries
CREATE INDEX IF NOT EXISTS idx_search_history_user_created
  ON search_history (user_id, created_at DESC);
