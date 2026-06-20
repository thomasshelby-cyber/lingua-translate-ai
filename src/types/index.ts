export interface Word {
  id: string;
  word: string;
  pronunciation: string | null;
  part_of_speech: string | null;
  definition: string;
  example_sentences: string[];
  synonyms: string[];
  antonyms: string[];
  related_words: string[];
  etymology: string | null;
  difficulty: string;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  word_id: string;
  created_at: string;
  words?: Word;
}

export interface VocabularyCollection {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
  word_count?: number;
}

export interface CollectionWord {
  id: string;
  collection_id: string;
  word_id: string;
  notes: string | null;
  created_at: string;
  words?: Word;
}

export interface SearchHistoryItem {
  id: string;
  user_id: string;
  word: string;
  results_count: number;
  language_detected: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  model: string | null;
  created_at: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface QuizResult {
  id: string;
  user_id: string;
  quiz_type: string;
  score: number;
  total_questions: number;
  questions_data: Record<string, unknown>;
  completed_at: string;
}

export interface WordOfTheDay {
  id: string;
  word_id: string;
  date: string;
  created_at: string;
  words?: Word;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
}

export const AI_MODELS: AIModel[] = [
  { id: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
  { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic' },
  { id: 'google/gemini-2.0-flash-lite-001', name: 'Gemini Flash', provider: 'Google' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', provider: 'DeepSeek' },
];

// New types for Lingua Translate AI
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  points: number;
  criteria_type: string;
  criteria_value: number;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
  achievements?: Achievement;
}

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  period: string;
  points: number;
  words_learned: number;
  quizzes_completed: number;
  ai_chats: number;
  rank: number;
  period_start: string;
  period_end: string;
  updated_at: string;
  profiles?: { full_name: string | null; email: string };
}

export interface LearningStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  total_days_active: number;
  updated_at: string;
}

export interface TelegramUser {
  id: string;
  user_id: string;
  telegram_chat_id: string | null;
  telegram_username: string | null;
  is_connected: boolean;
  sync_enabled: boolean;
  notifications_enabled: boolean;
  connected_at: string | null;
  created_at: string;
}

export interface AIGeneratedWord {
  id: string;
  user_id: string;
  category: string;
  words_data: Array<{
    word: string;
    pronunciation: string;
    part_of_speech: string;
    definition: string;
    example: string;
    synonyms: string[];
    difficulty: string;
  }>;
  is_saved: boolean;
  created_at: string;
}

export interface FlashcardDeck {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: string;
  card_count: number;
  created_at: string;
  updated_at: string;
}

export interface Flashcard {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  pronunciation: string | null;
  example: string | null;
  difficulty: string;
  review_count: number;
  correct_count: number;
  created_at: string;
}

export interface StudyPlan {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  daily_goal: number;
  weekly_goal: number;
  focus_areas: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WritingToolType {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const WRITING_TOOLS: WritingToolType[] = [
  { id: 'writing_assistant', name: 'Writing Assistant', icon: 'pen-tool', description: 'Get help improving your writing' },
  { id: 'sentence_generator', name: 'Sentence Generator', icon: 'quote', description: 'Generate example sentences' },
  { id: 'paraphraser', name: 'Paraphraser', icon: 'refresh-cw', description: 'Rewrite text in different styles' },
  { id: 'grammar_checker', name: 'Grammar Checker', icon: 'check-circle', description: 'Check grammar and get corrections' },
  { id: 'translator', name: 'AI Translator', icon: 'languages', description: 'Translate between languages' },
];

export const WORD_CATEGORIES = [
  { id: 'daily', name: 'Daily Vocabulary', icon: 'sun', color: 'amber' },
  { id: 'academic', name: 'Academic Words', icon: 'graduation-cap', color: 'blue' },
  { id: 'ielts', name: 'IELTS Vocabulary', icon: 'globe', color: 'emerald' },
  { id: 'toefl', name: 'TOEFL Vocabulary', icon: 'book-open', color: 'violet' },
  { id: 'business', name: 'Business Words', icon: 'briefcase', color: 'slate' },
  { id: 'beginner', name: 'Beginner Words', icon: 'sprout', color: 'green' },
  { id: 'advanced', name: 'Advanced Words', icon: 'rocket', color: 'rose' },
];

export interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

// AI / Search language list — expanded, used for translation targets and AI responses.
// This is NOT the UI language list. The AI auto-detects input language regardless.
export const AI_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'tk', name: 'Turkmen', nativeName: 'Türkmençe', flag: '🇹🇲' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦' },
];

// Keep legacy export for backward compatibility
export const SUPPORTED_LANGUAGES = AI_LANGUAGES;

