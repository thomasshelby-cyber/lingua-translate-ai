import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          role?: string;
        };
        Update: {
          full_name?: string | null;
          avatar_url?: string | null;
          role?: string;
          updated_at?: string;
        };
      };
      words: {
        Row: {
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
        };
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          word_id: string;
          created_at: string;
        };
      };
      vocabulary_collections: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          color: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      collection_words: {
        Row: {
          id: string;
          collection_id: string;
          word_id: string;
          notes: string | null;
          created_at: string;
        };
      };
      search_history: {
        Row: {
          id: string;
          user_id: string;
          word: string;
          results_count: number;
          language_detected: string | null;
          created_at: string;
        };
      };
      chat_history: {
        Row: {
          id: string;
          user_id: string;
          conversation_id: string;
          role: string;
          content: string;
          model: string | null;
          created_at: string;
        };
      };
      quiz_results: {
        Row: {
          id: string;
          user_id: string;
          quiz_type: string;
          score: number;
          total_questions: number;
          questions_data: Record<string, unknown>;
          completed_at: string;
        };
      };
      word_of_the_day: {
        Row: {
          id: string;
          word_id: string;
          date: string;
          created_at: string;
        };
      };
      admin_logs: {
        Row: {
          id: string;
          admin_id: string;
          action: string;
          target_table: string | null;
          target_id: string | null;
          details: Record<string, unknown>;
          created_at: string;
        };
      };
    };
  };
};
