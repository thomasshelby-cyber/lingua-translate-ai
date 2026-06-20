import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Word, SearchHistoryItem } from '../types';
import {
  Search, X, SlidersHorizontal, BookOpen, Clock, TrendingUp, ArrowRight,
  Sparkles, Volume2, Tag, Lightbulb, AlertCircle, Languages, CheckCircle2,
  ChevronDown, ChevronUp, Trash2, AlertTriangle, Lock, Eye, EyeOff
} from 'lucide-react';
import WordCard from '../components/WordCard';
import { useAuthStore } from '../stores/authStore';
import { cn } from '../lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AIWordResult {
  word: string;
  pronunciation?: string;
  part_of_speech?: string;
  definition: string;
  simple_explanation?: string;
  example_sentences?: string[];
  synonyms?: string[];
  antonyms?: string[];
  usage_tip?: string;
  source: 'ai' | 'dictionary_api';
}

interface AISentenceResult {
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

type AnyResult = Word | AIWordResult | AISentenceResult;
type SearchSource = 'database' | 'dictionary_api' | 'ai' | 'ai_sentence' | 'none' | null;

interface LookupResponse {
  results: AnyResult[];
  source: SearchSource;
  searchTerm: string;
  keyword?: string;
  dictionaryResults?: Word[] | null;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

async function lookupWord(query: string): Promise<LookupResponse> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/dictionary-lookup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'apikey': SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error('lookup failed');
    return await res.json();
  } catch {
    const term = query.trim().split(/\s+/).slice(-1)[0];
    const { data } = await supabase.from('words').select('*').ilike('word', `%${term}%`).limit(10);
    return { results: data || [], source: data && data.length > 0 ? 'database' : 'none', searchTerm: term };
  }
}

function isDbWord(w: AnyResult): w is Word { return 'id' in w && !('source' in w && (w as AIWordResult).source === 'ai'); }
function isSentenceResult(w: AnyResult): w is AISentenceResult { return 'source' in w && (w as AISentenceResult).source === 'ai_sentence'; }

// ─── Sentence analysis card ───────────────────────────────────────────────────

function SentenceAnalysisCard({ result, dictResults }: { result: AISentenceResult; dictResults?: Word[] | null }) {
  const [showVocab, setShowVocab] = useState(true);
  const hasCorrected = result.corrected && result.corrected !== result.original;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4 flex-wrap">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-50/80 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border border-sky-200/50 dark:border-sky-800/40">
            <Languages className="w-3 h-3" strokeWidth={2} />
            Sentence Analysis
          </span>
          <span className="text-xs text-surface-400 capitalize">{result.detected_language} detected</span>
        </div>

        {/* Original */}
        <div className="mb-4 p-3.5 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200/40 dark:border-surface-700/30">
          <p className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider mb-1">Input</p>
          <p className="text-surface-800 dark:text-surface-200 leading-relaxed font-medium">"{result.original}"</p>
        </div>

        {/* Translation */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Languages className="w-3.5 h-3.5 text-sky-500" strokeWidth={2} />
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">
              {result.translation_note || 'Translation'}
            </h4>
          </div>
          <p className="text-surface-800 dark:text-surface-100 leading-relaxed text-base">{result.translation}</p>
        </div>

        {/* Grammar correction */}
        {hasCorrected && (
          <div className="mb-4 p-3.5 bg-emerald-50/60 dark:bg-emerald-950/15 rounded-xl border border-emerald-200/40 dark:border-emerald-800/30">
            <div className="flex items-center gap-2 mb-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
              <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Corrected</h4>
            </div>
            <p className="text-emerald-800 dark:text-emerald-200 leading-relaxed font-medium">"{result.corrected}"</p>
            {result.correction_notes && (
              <p className="text-xs text-emerald-600/80 dark:text-emerald-400/70 mt-1.5">{result.correction_notes}</p>
            )}
          </div>
        )}

        {/* Meaning */}
        <div className="mb-4">
          <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Meaning</h4>
          <p className="text-surface-700 dark:text-surface-300 leading-relaxed">{result.meaning}</p>
        </div>

        {/* Simplified */}
        {result.simplified && result.simplified !== result.original && (
          <div className="p-3.5 bg-amber-50/60 dark:bg-amber-950/15 rounded-xl border border-amber-200/40 dark:border-amber-800/30 mb-4">
            <div className="flex items-center gap-2 mb-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
              <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Simplified</h4>
            </div>
            <p className="text-amber-800 dark:text-amber-200 leading-relaxed text-sm">{result.simplified}</p>
          </div>
        )}

        {/* Usage example */}
        {result.usage_example && (
          <div className="pt-4 border-t border-surface-200/50 dark:border-surface-700/40">
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1">Similar Usage</h4>
            <p className="text-sm italic text-surface-500 dark:text-surface-400 leading-relaxed">"{result.usage_example}"</p>
          </div>
        )}
      </div>

      {/* Key vocabulary */}
      {result.key_vocabulary && result.key_vocabulary.length > 0 && (
        <div className="glass-card p-5">
          <button
            onClick={() => setShowVocab(v => !v)}
            className="w-full flex items-center justify-between mb-1"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-violet-50/80 dark:bg-violet-950/20 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" strokeWidth={2} />
              </div>
              <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">Key Vocabulary</h3>
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded">
                {result.key_vocabulary.length}
              </span>
            </div>
            {showVocab
              ? <ChevronUp className="w-4 h-4 text-surface-400" strokeWidth={2} />
              : <ChevronDown className="w-4 h-4 text-surface-400" strokeWidth={2} />
            }
          </button>
          {showVocab && (
            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              {result.key_vocabulary.map((item, i) => (
                <div key={i} className="p-3 rounded-xl bg-surface-50/80 dark:bg-surface-800/40 border border-surface-200/30 dark:border-surface-700/20">
                  <span className="font-semibold text-surface-900 dark:text-surface-100 text-sm">{item.word}</span>
                  <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5 leading-relaxed">{item.meaning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bonus: dictionary results for extracted keyword */}
      {dictResults && dictResults.length > 0 && (
        <div>
          <p className="text-xs text-surface-400 font-medium mb-2 ml-1">
            Also found in dictionary for extracted keyword:
          </p>
          {dictResults.map((w) => (
            <WordCard key={w.id} word={w} isFavorite={false} onFavoriteToggle={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Single-word AI/API result card ──────────────────────────────────────────

function ExternalWordCard({ result, onSpeak }: { result: AIWordResult; onSpeak: (word: string) => void }) {
  const isAI = result.source === 'ai';
  return (
    <div className="glass-card p-5 sm:p-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <span className={cn(
          'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border',
          isAI
            ? 'bg-violet-50/80 dark:bg-violet-950/30 text-violet-700 dark:text-violet-400 border-violet-200/50 dark:border-violet-800/40'
            : 'bg-sky-50/80 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border-sky-200/50 dark:border-sky-800/40'
        )}>
          {isAI ? <Sparkles className="w-3 h-3" strokeWidth={2} /> : <BookOpen className="w-3 h-3" strokeWidth={2} />}
          {isAI ? 'AI Explanation' : 'Dictionary API'}
        </span>
        {isAI && <span className="text-xs text-surface-400">No exact match found — showing AI explanation</span>}
      </div>

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 tracking-tight">{result.word}</h2>
            <button
              onClick={() => onSpeak(result.word)}
              className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600 transition-colors"
            >
              <Volume2 className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
          {result.pronunciation && <p className="text-sm text-surface-400 mt-1 font-mono">{result.pronunciation}</p>}
          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            {result.part_of_speech && (
              <span className="badge bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200/50 dark:border-primary-800/40">
                <Tag className="w-3 h-3" />
                {result.part_of_speech}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Definition</h4>
          <p className="text-surface-700 dark:text-surface-300 leading-relaxed">{result.definition}</p>
        </div>
        {result.simple_explanation && (
          <div className="p-3.5 bg-amber-50/60 dark:bg-amber-950/15 rounded-xl border border-amber-200/40 dark:border-amber-800/30">
            <div className="flex items-center gap-2 mb-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
              <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Simple Explanation</h4>
            </div>
            <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">{result.simple_explanation}</p>
          </div>
        )}
        {result.example_sentences && result.example_sentences.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2">Examples</h4>
            <ul className="space-y-2">
              {result.example_sentences.map((ex, i) => (
                <li key={i} className="flex items-start gap-2.5 text-surface-600 dark:text-surface-400 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                  <span className="italic leading-relaxed">{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap gap-5">
          {result.synonyms && result.synonyms.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Synonyms</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.synonyms.map((s, i) => (
                  <span key={i} className="px-2.5 py-1 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-lg border border-emerald-200/40 dark:border-emerald-800/30">{s}</span>
                ))}
              </div>
            </div>
          )}
          {result.antonyms && result.antonyms.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Antonyms</h4>
              <div className="flex flex-wrap gap-1.5">
                {result.antonyms.map((a, i) => (
                  <span key={i} className="px-2.5 py-1 bg-rose-50/60 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 text-xs font-medium rounded-lg border border-rose-200/40 dark:border-rose-800/30">{a}</span>
                ))}
              </div>
            </div>
          )}
        </div>
        {result.usage_tip && (
          <div className="pt-3 border-t border-surface-200/50 dark:border-surface-700/40">
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1">Usage Tip</h4>
            <p className="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{result.usage_tip}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DictionaryPage() {
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<LookupResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [partOfSpeechFilter, setPartOfSpeechFilter] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [hasSearched, setHasSearched] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(true);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotal, setHistoryTotal] = useState(0);
  const HISTORY_PAGE_SIZE = 20;

  const loadSearchHistory = useCallback(async (page = 1) => {
    if (!user) return;
    const from = (page - 1) * HISTORY_PAGE_SIZE;
    const to = from + HISTORY_PAGE_SIZE - 1;
    const { data, count } = await supabase
      .from('search_history')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(from, to);
    if (data) {
      setSearchHistory(prev => page === 1 ? data : [...prev, ...data]);
      if (count !== null) setHistoryTotal(count);
    }
  }, [user]);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('favorites').select('word_id').eq('user_id', user.id);
    if (data) setFavorites(new Set(data.map(f => f.word_id)));
  }, [user]);

  useEffect(() => {
    loadSearchHistory(1);
    loadFavorites();
  }, [loadSearchHistory, loadFavorites]);

  const deleteHistoryItem = async (id: string) => {
    if (!user) return;
    setDeletingId(id);
    setConfirmDeleteId(null);
    setDeleteError(null);
    // Optimistic removal
    setSearchHistory(prev => prev.filter(item => item.id !== id));
    setHistoryTotal(prev => Math.max(0, prev - 1));
    const { error } = await supabase
      .from('search_history')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      // Rollback on failure
      setDeleteError('Failed to delete — please try again.');
      loadSearchHistory(1);
    }
    setDeletingId(null);
  };

  const clearAllHistory = async () => {
    if (!user) return;
    setClearingAll(true);
    setConfirmClearAll(false);
    setDeleteError(null);
    setSearchHistory([]);
    setHistoryTotal(0);
    const { error } = await supabase
      .from('search_history')
      .delete()
      .eq('user_id', user.id);
    if (error) {
      setDeleteError('Failed to clear history — please try again.');
      loadSearchHistory(1);
    }
    setClearingAll(false);
  };

  const speak = (word: string) => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      speechSynthesis.speak(u);
    }
  };

  const searchWords = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (!q) { setResponse(null); setHasSearched(false); return; }

    setLoading(true);
    setHasSearched(true);
    setResponse(null);

    const wordCount = q.split(/\s+/).length;
    if (wordCount > 4) {
      setLoadingStage('Analyzing sentence with AI…');
    } else if (wordCount > 1) {
      setLoadingStage('Analyzing phrase…');
    } else {
      setLoadingStage('Searching dictionary…');
    }

    const result = await lookupWord(q);

    // Apply client-side filters for DB results
    if (result.source === 'database') {
      let filtered = result.results as Word[];
      if (difficultyFilter) filtered = filtered.filter(w => w.difficulty === difficultyFilter);
      if (partOfSpeechFilter) filtered = filtered.filter(w => w.part_of_speech === partOfSpeechFilter);
      result.results = filtered;
    }

    setResponse(result);

    if (user && result.searchTerm) {
      // Detect language from AI sentence result if available
      const detectedLang = result.results.length > 0 && isSentenceResult(result.results[0])
        ? (result.results[0] as AISentenceResult).detected_language ?? null
        : null;

      await supabase.from('search_history').insert({
        user_id: user.id,
        word: result.searchTerm,
        results_count: result.results.length,
        language_detected: detectedLang,
      });

      // Auto-cleanup: keep only the most recent 200 records per user
      const { count } = await supabase
        .from('search_history')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      if (count && count > 200) {
        const excess = count - 200;
        const { data: oldest } = await supabase
          .from('search_history')
          .select('id')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(excess);
        if (oldest && oldest.length > 0) {
          await supabase
            .from('search_history')
            .delete()
            .in('id', oldest.map(r => r.id))
            .eq('user_id', user.id);
        }
      }

      setHistoryPage(1);
      loadSearchHistory(1);
    }

    setLoading(false);
    setLoadingStage('');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchWords(query);
  };

  const clearSearch = () => {
    setQuery('');
    setResponse(null);
    setHasSearched(false);
  };

  const sourceLabel: Record<NonNullable<SearchSource>, string> = {
    database: 'Local dictionary',
    dictionary_api: 'Free Dictionary API',
    ai: 'AI explanation',
    ai_sentence: 'AI analysis',
    none: '',
  };

  const hasResults = response && response.results.length > 0;

  return (
    <div className="page-container">
      <div className="text-center mb-10">
        <h1 className="section-title mb-3">
          <span className="gradient-text">Dictionary & Translator</span>
        </h1>
        <p className="section-subtitle mx-auto">
          Search a word, phrase, or full sentence — get definitions, translations, grammar corrections, and AI explanations.
        </p>
      </div>

      <div className="max-w-2xl mx-auto mb-8">
        <form onSubmit={handleSearch} className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" strokeWidth={2} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search word or type a sentence… e.g. "I am going to school"'
              className="input-field pl-12 pr-28 py-4 text-base"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {query && (
                <button type="button" onClick={clearSearch} className="icon-btn-sm">
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={cn('icon-btn-sm', showFilters && 'bg-primary-50 dark:bg-primary-950/30 text-primary-600')}
              >
                <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />
              </button>
              <button type="submit" className="btn-primary py-2 px-3.5">
                <Search className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </form>

        {showFilters && (
          <div className="glass-card p-4 mt-3 animate-slide-down">
            <p className="text-xs text-surface-400 mb-3">Filters apply to local dictionary results only.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5 block">Difficulty</label>
                <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className="input-field py-2.5 text-sm">
                  <option value="">All difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5 block">Part of Speech</label>
                <select value={partOfSpeechFilter} onChange={(e) => setPartOfSpeechFilter(e.target.value)} className="input-field py-2.5 text-sm">
                  <option value="">All types</option>
                  <option value="noun">Noun</option>
                  <option value="verb">Verb</option>
                  <option value="adjective">Adjective</option>
                  <option value="adverb">Adverb</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Input mode hint chips */}
        <div className="flex flex-wrap gap-2 mt-3">
          {[
            { label: 'Word', example: 'serendipity' },
            { label: 'Phrase', example: 'going to school' },
            { label: 'Sentence', example: 'I want to learn happiness meaning' },
            { label: 'Translate', example: 'translate Bonjour' },
          ].map(({ label, example }) => (
            <button
              key={label}
              type="button"
              onClick={() => { setQuery(example); searchWords(example); }}
              className="px-2.5 py-1 text-[11px] font-medium rounded-full bg-surface-100 dark:bg-surface-800/60 text-surface-500 dark:text-surface-400 hover:bg-primary-50 dark:hover:bg-primary-950/20 hover:text-primary-600 dark:hover:text-primary-400 border border-surface-200/40 dark:border-surface-700/30 transition-colors"
            >
              Try: <span className="font-semibold">"{example}"</span>
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-8 h-8 border-[3px] border-primary-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-surface-500 dark:text-surface-400 animate-pulse">
            {loadingStage || 'Searching…'}
          </p>
        </div>
      )}

      {/* Results */}
      {!loading && hasResults && response && (
        <div className="max-w-3xl mx-auto">
          {/* Source badge row */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <p className="text-sm text-surface-500 dark:text-surface-400 font-medium">
              {response.source === 'ai_sentence' ? (
                <span>AI sentence analysis for <strong className="text-surface-800 dark:text-surface-200">"{response.searchTerm}"</strong></span>
              ) : (
                <>
                  {response.searchTerm !== query.trim() && (
                    <span className="mr-2 text-primary-600 dark:text-primary-400">
                      Showing results for <strong>"{response.searchTerm}"</strong>
                    </span>
                  )}
                  <span className="text-surface-900 dark:text-surface-100 font-semibold">{response.results.length}</span>
                  {' '}result{response.results.length !== 1 ? 's' : ''}
                </>
              )}
            </p>
            {response.source && response.source !== 'none' && (
              <span className={cn(
                'flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border',
                response.source === 'database'
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/50'
                  : response.source === 'ai_sentence'
                  ? 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-200/50'
                  : response.source === 'ai'
                  ? 'bg-violet-50 dark:bg-violet-950/20 text-violet-700 dark:text-violet-400 border-violet-200/50'
                  : 'bg-sky-50 dark:bg-sky-950/20 text-sky-700 dark:text-sky-400 border-sky-200/50'
              )}>
                {(response.source === 'ai' || response.source === 'ai_sentence') && <Sparkles className="w-3 h-3" strokeWidth={2} />}
                {sourceLabel[response.source]}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {response.results.map((word, i) => {
              if (isSentenceResult(word)) {
                return (
                  <SentenceAnalysisCard
                    key={i}
                    result={word}
                    dictResults={response.dictionaryResults}
                  />
                );
              }
              if (isDbWord(word)) {
                return (
                  <WordCard
                    key={(word as Word).id}
                    word={word as Word}
                    isFavorite={favorites.has((word as Word).id)}
                    onFavoriteToggle={loadFavorites}
                  />
                );
              }
              return <ExternalWordCard key={i} result={word as AIWordResult} onSpeak={speak} />;
            })}
          </div>
        </div>
      )}

      {/* No results */}
      {!loading && hasSearched && !hasResults && (
        <div className="text-center py-20 max-w-sm mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
          </div>
          <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">Nothing found</h3>
          <p className="text-surface-500 dark:text-surface-400 text-sm mb-4">
            We searched our dictionary, the web, and AI — no results came back.
            Try a different spelling or add more context.
          </p>
          <button onClick={clearSearch} className="btn-secondary text-sm py-2">Clear search</button>
        </div>
      )}

      {/* Default landing state */}
      {!loading && !hasSearched && (
        <div className="max-w-2xl mx-auto space-y-5">
          {user && searchHistory.length > 0 && (
            <div className="glass-card p-5">
              {/* Card header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">Recent Searches</h3>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400">
                    {historyTotal}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200/40 dark:border-emerald-800/30">
                    <Lock className="w-2.5 h-2.5" strokeWidth={2} />
                    Private
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {/* Show / Hide toggle */}
                  <button
                    onClick={() => setShowHistory(v => !v)}
                    className="flex items-center gap-1 text-xs text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
                    title={showHistory ? 'Hide history' : 'Show history'}
                  >
                    {showHistory
                      ? <EyeOff className="w-3.5 h-3.5" strokeWidth={2} />
                      : <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                    }
                    <span className="hidden sm:inline">{showHistory ? 'Hide' : 'Show'}</span>
                  </button>
                  {/* Clear All */}
                  {confirmClearAll ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-surface-500">Clear all?</span>
                      <button
                        onClick={clearAllHistory}
                        disabled={clearingAll}
                        className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-50 transition-colors"
                      >
                        {clearingAll ? 'Clearing…' : 'Yes, clear'}
                      </button>
                      <button
                        onClick={() => setConfirmClearAll(false)}
                        className="px-2.5 py-1 text-[11px] font-medium rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmClearAll(true)}
                      className="flex items-center gap-1 text-xs text-surface-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                      Clear all
                    </button>
                  )}
                </div>
              </div>

              {/* Error message */}
              {deleteError && (
                <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-800/30">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" strokeWidth={2} />
                  <p className="text-xs text-red-600 dark:text-red-400">{deleteError}</p>
                  <button onClick={() => setDeleteError(null)} className="ml-auto text-red-400 hover:text-red-600">
                    <X className="w-3 h-3" strokeWidth={2} />
                  </button>
                </div>
              )}

              {/* History items */}
              {showHistory && (
                <>
                  <div className="flex flex-wrap gap-2">
                    {searchHistory.map((item) => {
                      const isDeleting = deletingId === item.id;
                      const isPendingConfirm = confirmDeleteId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            'group flex items-center gap-1 rounded-lg border transition-all duration-200',
                            isPendingConfirm
                              ? 'bg-red-50 dark:bg-red-950/20 border-red-200/60 dark:border-red-800/40 pl-3 pr-1.5 py-1.5'
                              : 'bg-surface-50 dark:bg-surface-800/60 border-surface-200/40 dark:border-surface-700/30 pl-3 pr-1.5 py-1.5'
                          )}
                        >
                          {isPendingConfirm ? (
                            <>
                              <span className="text-xs text-red-600 dark:text-red-400 font-medium">Delete "{item.word}"?</span>
                              <button
                                onClick={() => deleteHistoryItem(item.id)}
                                className="ml-1.5 p-1 rounded text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                                title="Confirm delete"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="p-1 rounded text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" strokeWidth={2} />
                              </button>
                            </>
                          ) : isDeleting ? (
                            <>
                              <span className="text-sm text-surface-400 font-medium">{item.word}</span>
                              <div className="ml-1.5 w-3.5 h-3.5 border-2 border-surface-300 border-t-transparent rounded-full animate-spin" />
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => { setQuery(item.word); searchWords(item.word); setConfirmDeleteId(null); }}
                                className="text-sm text-surface-600 dark:text-surface-400 font-medium hover:text-surface-800 dark:hover:text-surface-200 transition-colors"
                              >
                                {item.word}
                              </button>
                              {item.language_detected && (
                                <span className="ml-0.5 text-[10px] text-surface-400 font-mono">{item.language_detected}</span>
                              )}
                              <button
                                onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(item.id); }}
                                className="ml-1 p-1 rounded opacity-0 group-hover:opacity-100 text-surface-300 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-150"
                                title="Delete"
                              >
                                <X className="w-3 h-3" strokeWidth={2.5} />
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Load more */}
                  {searchHistory.length < historyTotal && (
                    <button
                      onClick={() => {
                        const nextPage = historyPage + 1;
                        setHistoryPage(nextPage);
                        loadSearchHistory(nextPage);
                      }}
                      className="mt-3 text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium"
                    >
                      Load more ({historyTotal - searchHistory.length} remaining)
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          <div className="glass-card p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-secondary-50/80 dark:bg-secondary-950/20 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-secondary-600 dark:text-secondary-400" strokeWidth={2} />
              </div>
              <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">Popular Words</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['serendipity', 'ephemeral', 'eloquent', 'resilience', 'mellifluous', 'ubiquitous'].map((word) => (
                <button
                  key={word}
                  onClick={() => { setQuery(word); searchWords(word); }}
                  className="group p-3 bg-surface-50 dark:bg-surface-800/40 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 hover:text-surface-900 dark:hover:text-surface-100 transition-all duration-200 text-left border border-surface-200/30 dark:border-surface-700/20 flex items-center justify-between"
                >
                  <span>{word}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-surface-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" strokeWidth={2.2} />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-primary-50/50 dark:bg-primary-950/15 border border-primary-200/40 dark:border-primary-800/30 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-primary-500 flex-shrink-0 mt-0.5" strokeWidth={2} />
            <p className="text-xs text-primary-700 dark:text-primary-400 leading-relaxed">
              <strong>Tip:</strong> Type a single word for a dictionary lookup, or a full sentence for AI-powered translation, grammar correction, and meaning analysis.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
