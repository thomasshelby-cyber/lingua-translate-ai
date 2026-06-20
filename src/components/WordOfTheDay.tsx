import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Word } from '../types';
import { Sparkles, Volume2, Calendar, Tag, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';

export default function WordOfTheDay() {
  const [word, setWord] = useState<Word | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    loadWordOfTheDay();
  }, []);

  const loadWordOfTheDay = async () => {
    const { data } = await supabase
      .from('word_of_the_day')
      .select('*, words(*)')
      .eq('date', new Date().toISOString().split('T')[0])
      .maybeSingle();
    if (data?.words) {
      setWord(data.words as unknown as Word);
    }
  };

  const playPronunciation = () => {
    if (word && 'speechSynthesis' in window) {
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(word.word);
      utterance.lang = 'en-US';
      utterance.onend = () => setIsPlaying(false);
      speechSynthesis.speak(utterance);
    }
  };

  if (!word) return null;

  return (
    <div className="glass-card p-6 sm:p-7 relative overflow-hidden group">
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-primary-400/10 to-secondary-400/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-accent-400/8 to-primary-400/8 rounded-full translate-y-1/2 -translate-x-1/3 blur-2xl" />

      <div className="relative">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-[0_4px_12px_rgba(2,132,199,0.25)]">
            <Sparkles className="w-4 h-4 text-white" strokeWidth={2.2} />
          </div>
          <h3 className="text-sm font-bold text-surface-900 dark:text-surface-100 uppercase tracking-wider">Word of the Day</h3>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-surface-400 font-medium bg-surface-100 dark:bg-surface-800/60 px-2.5 py-1 rounded-full">
            <Calendar className="w-3 h-3" strokeWidth={2} />
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          </span>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <h2 className="text-3xl sm:text-4xl font-bold gradient-text tracking-tight">{word.word}</h2>
          <button
            onClick={playPronunciation}
            className={cn(
              'p-2.5 rounded-xl transition-all duration-200',
              isPlaying
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                : 'hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-400 hover:text-surface-600'
            )}
          >
            <Volume2 className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {word.pronunciation && (
          <p className="text-sm text-surface-400 font-mono mb-2">{word.pronunciation}</p>
        )}

        {word.part_of_speech && (
          <span className="inline-flex items-center gap-1 badge bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border border-primary-200/50 dark:border-primary-800/40 mb-4">
            <Tag className="w-3 h-3" />
            {word.part_of_speech}
          </span>
        )}

        <p className="text-surface-700 dark:text-surface-300 leading-relaxed mb-5">{word.definition}</p>

        {word.example_sentences && word.example_sentences.length > 0 && (
          <div className="bg-surface-50/80 dark:bg-surface-800/50 rounded-xl p-4 border border-surface-200/40 dark:border-surface-700/30">
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-surface-400" strokeWidth={2} />
              <span className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Example</span>
            </div>
            <p className="text-sm text-surface-600 dark:text-surface-400 italic leading-relaxed">
              &ldquo;{word.example_sentences[0]}&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
