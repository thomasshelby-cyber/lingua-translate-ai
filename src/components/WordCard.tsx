import { Word } from '../types';
import { Volume2, Bookmark, BookmarkCheck, ArrowUpRight, Tag } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { cn } from '../lib/utils';

interface WordCardProps {
  word: Word;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
  compact?: boolean;
}

export default function WordCard({ word, isFavorite = false, onFavoriteToggle, compact = false }: WordCardProps) {
  const { user } = useAuthStore();
  const [favorite, setFavorite] = useState(isFavorite);
  const [isPlaying, setIsPlaying] = useState(false);
  const [expanded, setExpanded] = useState(!compact);

  const handleFavorite = async () => {
    if (!user) return;
    try {
      if (favorite) {
        await supabase.from('favorites').delete().eq('word_id', word.id).eq('user_id', user.id);
      } else {
        await supabase.from('favorites').insert({ word_id: word.id });
      }
      setFavorite(!favorite);
      onFavoriteToggle?.();
    } catch {
      // silent
    }
  };

  const playPronunciation = () => {
    if ('speechSynthesis' in window) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = 'en-US';
      utterance.onend = () => setIsPlaying(false);
      speechSynthesis.speak(utterance);
    }
  };

  const difficultyColor = {
    easy: 'bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/40',
    medium: 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/40',
    hard: 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-200/60 dark:border-rose-800/40',
  };

  if (compact) {
    return (
      <div className="glass-card p-4 card-hover group cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-surface-900 dark:text-surface-100 tracking-tight">{word.word}</h3>
              <ArrowUpRight className="w-3.5 h-3.5 text-surface-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            {word.pronunciation && (
              <p className="text-xs text-surface-400 mt-0.5 font-mono">{word.pronunciation}</p>
            )}
            <p className="text-sm text-surface-600 dark:text-surface-400 mt-1.5 line-clamp-2 leading-relaxed">{word.definition}</p>
          </div>
          <div className="flex items-center gap-1 ml-3 flex-shrink-0">
            <button
              onClick={(e) => { e.stopPropagation(); playPronunciation(); }}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-200',
                isPlaying ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600' : 'hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400'
              )}
            >
              <Volume2 className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
            {user && (
              <button
                onClick={(e) => { e.stopPropagation(); handleFavorite(); }}
                className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"
              >
                {favorite ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-primary-500" strokeWidth={2.2} />
                ) : (
                  <Bookmark className="w-3.5 h-3.5 text-surface-400" strokeWidth={2} />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-5 sm:p-6 card-hover animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 tracking-tight">{word.word}</h2>
            <button
              onClick={playPronunciation}
              className={cn(
                'p-2 rounded-lg transition-all duration-200',
                isPlaying
                  ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                  : 'hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600'
              )}
            >
              <Volume2 className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
          {word.pronunciation && (
            <p className="text-sm text-surface-400 mt-1 font-mono">{word.pronunciation}</p>
          )}
          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            {word.part_of_speech && (
              <span className="badge bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200/50 dark:border-primary-800/40">
                <Tag className="w-3 h-3" />
                {word.part_of_speech}
              </span>
            )}
            <span className={cn('badge border', difficultyColor[word.difficulty as keyof typeof difficultyColor] || difficultyColor.medium)}>
              {word.difficulty}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 ml-3 flex-shrink-0">
          {user && (
            <button
              onClick={handleFavorite}
              className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 transition-all duration-200 active:scale-90"
            >
              {favorite ? (
                <BookmarkCheck className="w-5 h-5 text-primary-500" strokeWidth={2.2} />
              ) : (
                <Bookmark className="w-5 h-5 text-surface-400" strokeWidth={2} />
              )}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Definition</h4>
          <p className="text-surface-700 dark:text-surface-300 leading-relaxed">{word.definition}</p>
        </div>

        {word.example_sentences && word.example_sentences.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2">Examples</h4>
            <ul className="space-y-2">
              {word.example_sentences.map((example, i) => (
                <li key={i} className="flex items-start gap-2.5 text-surface-600 dark:text-surface-400 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                  <span className="italic leading-relaxed">{example}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-5">
          {word.synonyms && word.synonyms.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Synonyms</h4>
              <div className="flex flex-wrap gap-1.5">
                {word.synonyms.map((syn, i) => (
                  <span key={i} className="px-2.5 py-1 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium rounded-lg border border-emerald-200/40 dark:border-emerald-800/30">
                    {syn}
                  </span>
                ))}
              </div>
            </div>
          )}
          {word.antonyms && word.antonyms.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1.5">Antonyms</h4>
              <div className="flex flex-wrap gap-1.5">
                {word.antonyms.map((ant, i) => (
                  <span key={i} className="px-2.5 py-1 bg-rose-50/60 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 text-xs font-medium rounded-lg border border-rose-200/40 dark:border-rose-800/30">
                    {ant}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {word.etymology && (
          <div className="pt-3 border-t border-surface-200/50 dark:border-surface-700/40">
            <h4 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-1">Etymology</h4>
            <p className="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{word.etymology}</p>
          </div>
        )}
      </div>
    </div>
  );
}
