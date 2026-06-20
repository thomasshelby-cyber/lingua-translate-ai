/*
# AI Vocabulary Assistant - Complete Database Schema

1. New Tables
- `profiles` - Extended user profiles linked to auth.users
- `words` - Dictionary words with definitions and metadata
- `favorites` - User saved favorite words
- `vocabulary_collections` - User-created word collections
- `collection_words` - Words within collections (junction table)
- `search_history` - User word search history
- `chat_history` - AI assistant conversation history
- `quiz_results` - User quiz scores and results
- `word_of_the_day` - Daily featured words
- `admin_logs` - Administrator activity logs

2. Security
- Enable RLS on all tables
- Owner-scoped policies for user data
- Public read for words and word_of_the_day
- Admin policies for admin_logs

3. Indexes
- Indexes on frequently queried columns (user_id, word_id, created_at)
*/

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Words dictionary table
CREATE TABLE IF NOT EXISTS words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word text NOT NULL UNIQUE,
  pronunciation text,
  part_of_speech text,
  definition text NOT NULL,
  example_sentences text[] DEFAULT '{}',
  synonyms text[] DEFAULT '{}',
  antonyms text[] DEFAULT '{}',
  related_words text[] DEFAULT '{}',
  etymology text,
  difficulty text DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  created_at timestamptz DEFAULT now()
);

-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id uuid NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, word_id)
);

-- Vocabulary collections
CREATE TABLE IF NOT EXISTS vocabulary_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  color text DEFAULT 'blue',
  is_public boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Collection words junction
CREATE TABLE IF NOT EXISTS collection_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES vocabulary_collections(id) ON DELETE CASCADE,
  word_id uuid NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(collection_id, word_id)
);

-- Search history
CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  word text NOT NULL,
  results_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Chat history
CREATE TABLE IF NOT EXISTS chat_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  model text,
  created_at timestamptz DEFAULT now()
);

-- Quiz results
CREATE TABLE IF NOT EXISTS quiz_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_type text NOT NULL CHECK (quiz_type IN ('multiple_choice', 'fill_blank', 'match_definition', 'synonym', 'antonym')),
  score integer NOT NULL,
  total_questions integer NOT NULL,
  questions_data jsonb DEFAULT '{}',
  completed_at timestamptz DEFAULT now()
);

-- Word of the day
CREATE TABLE IF NOT EXISTS word_of_the_day (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id uuid NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  date date NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Admin logs
CREATE TABLE IF NOT EXISTS admin_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_table text,
  target_id uuid,
  details jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE words ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE vocabulary_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE word_of_the_day ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Words policies (public read, admin write)
DROP POLICY IF EXISTS "select_words" ON words;
CREATE POLICY "select_words" ON words FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_words" ON words;
CREATE POLICY "insert_words" ON words FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "update_words" ON words;
CREATE POLICY "update_words" ON words FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "delete_words" ON words;
CREATE POLICY "delete_words" ON words FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Favorites policies
DROP POLICY IF EXISTS "select_own_favorites" ON favorites;
CREATE POLICY "select_own_favorites" ON favorites FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON favorites;
CREATE POLICY "insert_own_favorites" ON favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_favorites" ON favorites;
CREATE POLICY "delete_own_favorites" ON favorites FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Vocabulary collections policies
DROP POLICY IF EXISTS "select_own_collections" ON vocabulary_collections;
CREATE POLICY "select_own_collections" ON vocabulary_collections FOR SELECT
  TO authenticated USING (auth.uid() = user_id OR is_public = true);

DROP POLICY IF EXISTS "insert_own_collections" ON vocabulary_collections;
CREATE POLICY "insert_own_collections" ON vocabulary_collections FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_collections" ON vocabulary_collections;
CREATE POLICY "update_own_collections" ON vocabulary_collections FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_collections" ON vocabulary_collections;
CREATE POLICY "delete_own_collections" ON vocabulary_collections FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Collection words policies
DROP POLICY IF EXISTS "select_collection_words" ON collection_words;
CREATE POLICY "select_collection_words" ON collection_words FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM vocabulary_collections WHERE id = collection_id AND (user_id = auth.uid() OR is_public = true)));

DROP POLICY IF EXISTS "insert_collection_words" ON collection_words;
CREATE POLICY "insert_collection_words" ON collection_words FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM vocabulary_collections WHERE id = collection_id AND user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_collection_words" ON collection_words;
CREATE POLICY "delete_collection_words" ON collection_words FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM vocabulary_collections WHERE id = collection_id AND user_id = auth.uid()));

-- Search history policies
DROP POLICY IF EXISTS "select_own_search_history" ON search_history;
CREATE POLICY "select_own_search_history" ON search_history FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_search_history" ON search_history;
CREATE POLICY "insert_own_search_history" ON search_history FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_search_history" ON search_history;
CREATE POLICY "delete_own_search_history" ON search_history FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Chat history policies
DROP POLICY IF EXISTS "select_own_chat_history" ON chat_history;
CREATE POLICY "select_own_chat_history" ON chat_history FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_chat_history" ON chat_history;
CREATE POLICY "insert_own_chat_history" ON chat_history FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_chat_history" ON chat_history;
CREATE POLICY "delete_own_chat_history" ON chat_history FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Quiz results policies
DROP POLICY IF EXISTS "select_own_quiz_results" ON quiz_results;
CREATE POLICY "select_own_quiz_results" ON quiz_results FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_quiz_results" ON quiz_results;
CREATE POLICY "insert_own_quiz_results" ON quiz_results FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_quiz_results" ON quiz_results;
CREATE POLICY "delete_own_quiz_results" ON quiz_results FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Word of the day policies (public read)
DROP POLICY IF EXISTS "select_word_of_day" ON word_of_the_day;
CREATE POLICY "select_word_of_day" ON word_of_the_day FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_word_of_day" ON word_of_the_day;
CREATE POLICY "insert_word_of_day" ON word_of_the_day FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Admin logs policies
DROP POLICY IF EXISTS "select_admin_logs" ON admin_logs;
CREATE POLICY "select_admin_logs" ON admin_logs FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "insert_admin_logs" ON admin_logs;
CREATE POLICY "insert_admin_logs" ON admin_logs FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_word_id ON favorites(word_id);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON vocabulary_collections(user_id);
CREATE INDEX IF NOT EXISTS idx_collection_words_collection_id ON collection_words(collection_id);
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_created_at ON search_history(created_at);
CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_conversation_id ON chat_history(conversation_id);
CREATE INDEX IF NOT EXISTS idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX IF NOT EXISTS idx_word_of_day_date ON word_of_the_day(date);
CREATE INDEX IF NOT EXISTS idx_words_word ON words(word);

-- Insert sample words
INSERT INTO words (word, pronunciation, part_of_speech, definition, example_sentences, synonyms, antonyms, difficulty) VALUES
  ('serendipity', '/ˌser.ənˈdɪp.ə.ti/', 'noun', 'The occurrence and development of events by chance in a happy or beneficial way.', ARRAY['Finding that rare book at a garage sale was pure serendipity.', 'Their meeting was a moment of serendipity that changed both their lives.'], ARRAY['fortune', 'luck', 'chance'], ARRAY['misfortune', 'bad luck'], 'medium'),
  ('ephemeral', '/ɪˈfem.ər.əl/', 'adjective', 'Lasting for a very short time.', ARRAY['Fashions are ephemeral, changing with every season.', 'The beauty of the sunset was ephemeral but unforgettable.'], ARRAY['transient', 'fleeting', 'momentary'], ARRAY['permanent', 'eternal', 'everlasting'], 'hard'),
  ('eloquent', '/ˈel.ə.kwənt/', 'adjective', 'Fluent or persuasive in speaking or writing.', ARRAY['She gave an eloquent speech that moved the audience to tears.', 'His eloquent writing style captivated readers worldwide.'], ARRAY['articulate', 'expressive', 'persuasive'], ARRAY['inarticulate', 'tongue-tied', 'hesitant'], 'medium'),
  ('resilience', '/rɪˈzɪl.jəns/', 'noun', 'The capacity to recover quickly from difficulties; toughness.', ARRAY['Her resilience in the face of adversity was truly inspiring.', 'The community showed remarkable resilience after the natural disaster.'], ARRAY['toughness', 'strength', 'durability'], ARRAY['fragility', 'weakness', 'vulnerability'], 'medium'),
  ('mellifluous', '/məˈlɪf.lu.əs/', 'adjective', '(of a voice or words) sweet or musical; pleasant to hear.', ARRAY['The singer''s mellifluous voice filled the concert hall.', 'She spoke in a mellifluous tone that calmed everyone in the room.'], ARRAY['dulcet', 'honeyed', 'melodious'], ARRAY['harsh', 'grating', 'discordant'], 'hard'),
  ('ubiquitous', '/juːˈbɪk.wɪ.təs/', 'adjective', 'Present, appearing, or found everywhere.', ARRAY['Smartphones have become ubiquitous in modern society.', 'The ubiquitous presence of coffee shops makes it easy to find a place to work.'], ARRAY['omnipresent', 'pervasive', 'universal'], ARRAY['rare', 'scarce', 'uncommon'], 'hard'),
  ('pragmatic', '/præɡˈmæt.ɪk/', 'adjective', 'Dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations.', ARRAY['We need a pragmatic approach to solve this budget crisis.', 'Her pragmatic decision saved the company thousands of dollars.'], ARRAY['practical', 'realistic', 'sensible'], ARRAY['idealistic', 'impractical', 'unrealistic'], 'medium'),
  ('luminous', '/ˈluː.mɪ.nəs/', 'adjective', 'Full of or shedding light; bright or shining, especially in the dark.', ARRAY['The luminous dial of the watch glowed in the darkness.', 'Her luminous smile lit up the entire room.'], ARRAY['radiant', 'brilliant', 'glowing'], ARRAY['dark', 'dim', 'dull'], 'easy'),
  ('cacophony', '/kəˈkɒf.ə.ni/', 'noun', 'A harsh, discordant mixture of sounds.', ARRAY['The cacophony of the city streets was overwhelming.', 'A cacophony of horns and sirens filled the air during rush hour.'], ARRAY['din', 'racket', 'clamor'], ARRAY['harmony', 'melody', 'silence'], 'hard'),
  ('benevolent', '/bəˈnev.əl.ənt/', 'adjective', 'Well meaning and kindly.', ARRAY['The benevolent donor gave millions to charity.', 'She had a benevolent nature and always helped those in need.'], ARRAY['kind', 'generous', 'charitable'], ARRAY['malevolent', 'cruel', 'selfish'], 'medium')
ON CONFLICT (word) DO NOTHING;

-- Insert today's word of the day
INSERT INTO word_of_the_day (word_id, date)
SELECT id, CURRENT_DATE FROM words WHERE word = 'serendipity'
ON CONFLICT (date) DO NOTHING;
