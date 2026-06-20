/*
# LinguaBot AI - Feature Expansion Migration

1. New Tables
- `achievements` - Badge definitions and criteria
- `user_achievements` - User-earned achievements
- `leaderboard` - Weekly and monthly rankings
- `learning_streaks` - Daily streak tracking
- `telegram_users` - Telegram bot user connections
- `telegram_messages` - Telegram conversation history
- `ai_generated_words` - AI-generated vocabulary sets
- `writing_sessions` - AI writing assistant sessions
- `flashcard_decks` - AI flashcard collections
- `flashcards` - Individual flashcards
- `study_plans` - AI study planner entries
- `grammar_checks` - Grammar checker history
- `translations` - Translation history
- `paraphrases` - Paraphrasing tool history

2. Security
- Enable RLS on all new tables
- Owner-scoped policies for user data
- Admin policies for management tables

3. Indexes
- Indexes on frequently queried columns
*/

-- Achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text NOT NULL,
  icon text DEFAULT 'trophy',
  color text DEFAULT 'blue',
  points integer NOT NULL DEFAULT 10,
  criteria_type text NOT NULL,
  criteria_value integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- User achievements
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at timestamptz DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);

-- Leaderboard
CREATE TABLE IF NOT EXISTS leaderboard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  period text NOT NULL CHECK (period IN ('weekly', 'monthly', 'all_time')),
  points integer NOT NULL DEFAULT 0,
  words_learned integer NOT NULL DEFAULT 0,
  quizzes_completed integer NOT NULL DEFAULT 0,
  ai_chats integer NOT NULL DEFAULT 0,
  rank integer,
  period_start date NOT NULL,
  period_end date NOT NULL,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, period, period_start)
);

-- Learning streaks
CREATE TABLE IF NOT EXISTS learning_streaks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  last_activity_date date,
  total_days_active integer NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Telegram users
CREATE TABLE IF NOT EXISTS telegram_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_chat_id text,
  telegram_username text,
  is_connected boolean DEFAULT false,
  sync_enabled boolean DEFAULT true,
  notifications_enabled boolean DEFAULT true,
  connected_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Telegram messages
CREATE TABLE IF NOT EXISTS telegram_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_chat_id text NOT NULL,
  message_text text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('incoming', 'outgoing')),
  created_at timestamptz DEFAULT now()
);

-- AI generated words
CREATE TABLE IF NOT EXISTS ai_generated_words (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('daily', 'academic', 'ielts', 'toefl', 'business', 'beginner', 'advanced')),
  words_data jsonb NOT NULL DEFAULT '[]',
  is_saved boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Writing sessions
CREATE TABLE IF NOT EXISTS writing_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  tool_type text NOT NULL CHECK (tool_type IN ('writing_assistant', 'sentence_generator', 'paraphraser', 'grammar_checker')),
  input_text text NOT NULL,
  output_text text,
  created_at timestamptz DEFAULT now()
);

-- Flashcard decks
CREATE TABLE IF NOT EXISTS flashcard_decks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  category text DEFAULT 'general',
  card_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Flashcards
CREATE TABLE IF NOT EXISTS flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deck_id uuid NOT NULL REFERENCES flashcard_decks(id) ON DELETE CASCADE,
  front text NOT NULL,
  back text NOT NULL,
  pronunciation text,
  example text,
  difficulty text DEFAULT 'medium',
  review_count integer DEFAULT 0,
  correct_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Study plans
CREATE TABLE IF NOT EXISTS study_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  daily_goal integer DEFAULT 10,
  weekly_goal integer DEFAULT 50,
  focus_areas text[] DEFAULT '{}',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Grammar checks
CREATE TABLE IF NOT EXISTS grammar_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  input_text text NOT NULL,
  corrected_text text,
  errors jsonb DEFAULT '[]',
  score integer,
  created_at timestamptz DEFAULT now()
);

-- Translations
CREATE TABLE IF NOT EXISTS translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  source_text text NOT NULL,
  translated_text text,
  source_language text DEFAULT 'en',
  target_language text DEFAULT 'es',
  created_at timestamptz DEFAULT now()
);

-- Paraphrases
CREATE TABLE IF NOT EXISTS paraphrases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  original_text text NOT NULL,
  paraphrased_text text,
  style text DEFAULT 'standard',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE telegram_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generated_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE writing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE paraphrases ENABLE ROW LEVEL SECURITY;

-- Achievements policies (public read)
DROP POLICY IF EXISTS "select_achievements" ON achievements;
CREATE POLICY "select_achievements" ON achievements FOR SELECT
  TO anon, authenticated USING (true);

-- User achievements policies
DROP POLICY IF EXISTS "select_own_achievements" ON user_achievements;
CREATE POLICY "select_own_achievements" ON user_achievements FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_achievements" ON user_achievements;
CREATE POLICY "insert_own_achievements" ON user_achievements FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Leaderboard policies (public read)
DROP POLICY IF EXISTS "select_leaderboard" ON leaderboard;
CREATE POLICY "select_leaderboard" ON leaderboard FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_leaderboard" ON leaderboard;
CREATE POLICY "insert_own_leaderboard" ON leaderboard FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_leaderboard" ON leaderboard;
CREATE POLICY "update_own_leaderboard" ON leaderboard FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Learning streaks policies
DROP POLICY IF EXISTS "select_own_streaks" ON learning_streaks;
CREATE POLICY "select_own_streaks" ON learning_streaks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_streaks" ON learning_streaks;
CREATE POLICY "insert_own_streaks" ON learning_streaks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_streaks" ON learning_streaks;
CREATE POLICY "update_own_streaks" ON learning_streaks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Telegram users policies
DROP POLICY IF EXISTS "select_own_telegram" ON telegram_users;
CREATE POLICY "select_own_telegram" ON telegram_users FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_telegram" ON telegram_users;
CREATE POLICY "insert_own_telegram" ON telegram_users FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_telegram" ON telegram_users;
CREATE POLICY "update_own_telegram" ON telegram_users FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Telegram messages policies
DROP POLICY IF EXISTS "select_own_telegram_msgs" ON telegram_messages;
CREATE POLICY "select_own_telegram_msgs" ON telegram_messages FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_telegram_msgs" ON telegram_messages;
CREATE POLICY "insert_own_telegram_msgs" ON telegram_messages FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- AI generated words policies
DROP POLICY IF EXISTS "select_own_ai_words" ON ai_generated_words;
CREATE POLICY "select_own_ai_words" ON ai_generated_words FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_ai_words" ON ai_generated_words;
CREATE POLICY "insert_own_ai_words" ON ai_generated_words FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_ai_words" ON ai_generated_words;
CREATE POLICY "delete_own_ai_words" ON ai_generated_words FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Writing sessions policies
DROP POLICY IF EXISTS "select_own_writing" ON writing_sessions;
CREATE POLICY "select_own_writing" ON writing_sessions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_writing" ON writing_sessions;
CREATE POLICY "insert_own_writing" ON writing_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Flashcard decks policies
DROP POLICY IF EXISTS "select_own_decks" ON flashcard_decks;
CREATE POLICY "select_own_decks" ON flashcard_decks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_decks" ON flashcard_decks;
CREATE POLICY "insert_own_decks" ON flashcard_decks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_decks" ON flashcard_decks;
CREATE POLICY "update_own_decks" ON flashcard_decks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_decks" ON flashcard_decks;
CREATE POLICY "delete_own_decks" ON flashcard_decks FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Flashcards policies
DROP POLICY IF EXISTS "select_flashcards" ON flashcards;
CREATE POLICY "select_flashcards" ON flashcards FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM flashcard_decks WHERE id = deck_id AND user_id = auth.uid()));

DROP POLICY IF EXISTS "insert_flashcards" ON flashcards;
CREATE POLICY "insert_flashcards" ON flashcards FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM flashcard_decks WHERE id = deck_id AND user_id = auth.uid()));

DROP POLICY IF EXISTS "delete_flashcards" ON flashcards;
CREATE POLICY "delete_flashcards" ON flashcards FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM flashcard_decks WHERE id = deck_id AND user_id = auth.uid()));

-- Study plans policies
DROP POLICY IF EXISTS "select_own_plans" ON study_plans;
CREATE POLICY "select_own_plans" ON study_plans FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_plans" ON study_plans;
CREATE POLICY "insert_own_plans" ON study_plans FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_plans" ON study_plans;
CREATE POLICY "update_own_plans" ON study_plans FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Grammar checks policies
DROP POLICY IF EXISTS "select_own_grammar" ON grammar_checks;
CREATE POLICY "select_own_grammar" ON grammar_checks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_grammar" ON grammar_checks;
CREATE POLICY "insert_own_grammar" ON grammar_checks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Translations policies
DROP POLICY IF EXISTS "select_own_translations" ON translations;
CREATE POLICY "select_own_translations" ON translations FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_translations" ON translations;
CREATE POLICY "insert_own_translations" ON translations FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Paraphrases policies
DROP POLICY IF EXISTS "select_own_paraphrases" ON paraphrases;
CREATE POLICY "select_own_paraphrases" ON paraphrases FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_paraphrases" ON paraphrases;
CREATE POLICY "insert_own_paraphrases" ON paraphrases FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_leaderboard_period ON leaderboard(period, period_start);
CREATE INDEX IF NOT EXISTS idx_leaderboard_user ON leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_streaks_user ON learning_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_telegram_users_user ON telegram_users(user_id);
CREATE INDEX IF NOT EXISTS idx_telegram_messages_user ON telegram_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generated_words_user ON ai_generated_words(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcard_decks_user ON flashcard_decks(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_deck ON flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_study_plans_user ON study_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_grammar_checks_user ON grammar_checks(user_id);
CREATE INDEX IF NOT EXISTS idx_translations_user ON translations(user_id);
CREATE INDEX IF NOT EXISTS idx_paraphrases_user ON paraphrases(user_id);

-- Insert default achievements
INSERT INTO achievements (name, description, icon, color, points, criteria_type, criteria_value) VALUES
  ('First Search', 'Performed your first word search', 'search', 'blue', 10, 'searches', 1),
  ('Word Explorer', 'Performed 10 word searches', 'search', 'blue', 25, 'searches', 10),
  ('Dictionary Master', 'Performed 50 word searches', 'search', 'blue', 50, 'searches', 50),
  ('First Save', 'Saved your first word', 'heart', 'red', 10, 'favorites', 1),
  ('Vocabulary Builder', 'Saved 10 words', 'heart', 'red', 25, 'favorites', 10),
  ('Word Collector', 'Saved 50 words', 'heart', 'red', 100, 'favorites', 50),
  ('Quiz Novice', 'Completed your first quiz', 'trophy', 'orange', 15, 'quizzes', 1),
  ('Quiz Master', 'Completed 10 quizzes', 'trophy', 'orange', 50, 'quizzes', 10),
  ('Perfect Score', 'Scored 100% on a quiz', 'star', 'yellow', 50, 'perfect_quiz', 1),
  ('AI Explorer', 'Sent your first AI message', 'bot', 'purple', 10, 'ai_chats', 1),
  ('AI Conversationalist', 'Sent 50 AI messages', 'bot', 'purple', 50, 'ai_chats', 50),
  ('Streak Starter', 'Maintained a 3-day learning streak', 'flame', 'orange', 25, 'streak', 3),
  ('Streak Keeper', 'Maintained a 7-day learning streak', 'flame', 'orange', 50, 'streak', 7),
  ('Streak Champion', 'Maintained a 30-day learning streak', 'flame', 'red', 150, 'streak', 30),
  ('Telegram User', 'Connected your Telegram account', 'send', 'blue', 20, 'telegram', 1),
  ('Flashcard Creator', 'Created your first flashcard deck', 'layers', 'green', 15, 'flashcards', 1),
  ('Grammar Guru', 'Used the grammar checker', 'check-circle', 'teal', 15, 'grammar', 1),
  ('Translator', 'Used the translation tool', 'languages', 'indigo', 15, 'translations', 1)
ON CONFLICT (name) DO NOTHING;
