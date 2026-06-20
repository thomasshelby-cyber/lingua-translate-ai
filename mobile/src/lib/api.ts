import { supabase } from './supabase';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

const headers = {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  apikey: SUPABASE_ANON_KEY,
};

// ─── Dictionary / Translation ─────────────────────────────────────────────────

export type DictionarySource = 'database' | 'dictionary_api' | 'ai' | 'ai_sentence' | 'none';

export interface DictionaryWordResult {
  source: 'ai' | 'dictionary_api';
  word: string;
  pronunciation?: string;
  part_of_speech?: string;
  definition: string;
  simple_explanation?: string;
  example_sentences?: string[];
  synonyms?: string[];
  antonyms?: string[];
  usage_tip?: string;
}

export interface SentenceAnalysisResult {
  source: 'ai_sentence';
  original: string;
  input_type: 'phrase' | 'sentence';
  detected_language: string;
  translation: string;
  translation_note: string;
  corrected: string;
  correction_notes: string;
  meaning: string;
  simplified: string;
  key_vocabulary: { word: string; meaning: string }[];
  usage_example: string;
}

export type DictionaryResult = DictionaryWordResult | SentenceAnalysisResult;

export interface DictionaryResponse {
  results: DictionaryResult[];
  source: DictionarySource;
  searchTerm: string;
  keyword?: string;
  dictionaryResults?: unknown[] | null;
}

export async function lookupDictionary(query: string): Promise<DictionaryResponse> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/dictionary-lookup`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error('Dictionary lookup failed');
  return res.json();
}

// ─── AI Chat ──────────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIChatResponse {
  choices: { message: { content: string } }[];
}

export async function sendAIMessage(
  messages: ChatMessage[],
  model = 'openai/gpt-3.5-turbo',
): Promise<string> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ messages, model }),
  });
  if (!res.ok) throw new Error('AI request failed');
  const data: AIChatResponse = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

// ─── Search history ───────────────────────────────────────────────────────────

export async function getSearchHistory(userId: string) {
  const { data } = await supabase
    .from('search_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(20);
  return data ?? [];
}

export async function addSearchHistory(word: string, resultsCount: number) {
  await supabase.from('search_history').insert({ word, results_count: resultsCount });
}

export async function deleteSearchHistoryItem(id: string, userId: string) {
  const { error } = await supabase
    .from('search_history')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function clearSearchHistory(userId: string) {
  const { error } = await supabase
    .from('search_history')
    .delete()
    .eq('user_id', userId);
  if (error) throw error;
}

// ─── Vocabulary / favorites ───────────────────────────────────────────────────

export async function getFavorites(userId: string) {
  const { data } = await supabase
    .from('favorites')
    .select('*, words(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  return data ?? [];
}

// ─── User profile ─────────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  return data;
}
