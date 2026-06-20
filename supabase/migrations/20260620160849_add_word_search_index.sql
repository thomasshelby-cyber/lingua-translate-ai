-- Enable pg_trgm for fuzzy/partial search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- GIN index on the word column for fast ILIKE/trigram searches
CREATE INDEX IF NOT EXISTS idx_words_word_trgm ON words USING GIN (word gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_words_definition_trgm ON words USING GIN (definition gin_trgm_ops);
