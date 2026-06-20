import { useState } from 'react';
import { useAIWriting } from '../hooks/useAIWriting';
import { WORD_CATEGORIES } from '../types';
import { Sparkles, Loader2, CheckCircle2, Volume2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface GeneratedWord {
  word: string;
  pronunciation: string;
  part_of_speech: string;
  definition: string;
  example: string;
  synonyms: string[];
  difficulty: string;
}

export default function AIWordGeneratorPage() {
  const [selectedCategory, setSelectedCategory] = useState('daily');
  const [count, setCount] = useState(5);
  const [generatedWords, setGeneratedWords] = useState<GeneratedWord[]>([]);
  const [saved, setSaved] = useState(false);
  const { loading, callAIWriting } = useAIWriting();

  const generate = async () => {
    setSaved(false);
    const result = await callAIWriting(String(count), 'word_generator', { style: selectedCategory });
    if (result) {
      try {
        const jsonMatch = result.match(/\[[\s\S]*\]/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : '[]');
        setGeneratedWords(parsed);
      } catch {
        setGeneratedWords([]);
      }
    }
  };

  const category = WORD_CATEGORIES.find(c => c.id === selectedCategory);

  const difficultyColor = (d: string) => {
    if (d === 'easy') return 'bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/40';
    if (d === 'hard') return 'bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/40';
    return 'bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/40';
  };

  return (
    <div className="page-container max-w-4xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">AI Word Generator</span>
        </h1>
        <p className="section-subtitle">Generate vocabulary sets powered by AI</p>
      </div>

      {/* Category Selection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
        {WORD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              'glass-card p-3 text-center card-hover transition-all duration-200 border-2',
              selectedCategory === cat.id
                ? 'border-primary-400/60 bg-primary-50/40 dark:bg-primary-950/15'
                : 'border-transparent'
            )}
          >
            <div className="text-xs font-semibold text-surface-700 dark:text-surface-300 capitalize">{cat.name}</div>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="glass-card p-5 mb-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-surface-600 dark:text-surface-400">Words:</label>
          <div className="flex gap-1">
            {[3, 5, 10].map((c) => (
              <button
                key={c}
                onClick={() => setCount(c)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-semibold transition-all',
                  count === c
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="btn-primary w-full sm:w-auto ml-auto"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : <Sparkles className="w-4 h-4" strokeWidth={2} />}
          Generate Words
        </button>
      </div>

      {/* Results */}
      {generatedWords.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">
              Generated {category?.name}
            </h3>
            {saved && (
              <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                Saved!
              </span>
            )}
          </div>
          {generatedWords.map((word, i) => (
            <div key={i} className="glass-card p-5 card-hover animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl font-bold text-surface-900 dark:text-surface-100">{word.word}</h2>
                    <span className={cn('badge border text-[10px]', difficultyColor(word.difficulty))}>
                      {word.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-surface-400 font-mono mt-0.5">{word.pronunciation}</p>
                </div>
                <button className="icon-btn-sm">
                  <Volume2 className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>
              <span className="badge bg-primary-50/80 dark:bg-primary-950/20 text-primary-700 dark:text-primary-300 border border-primary-200/50 dark:border-primary-800/40 text-[10px] mb-2">
                {word.part_of_speech}
              </span>
              <p className="text-surface-700 dark:text-surface-300 text-sm leading-relaxed mb-3">{word.definition}</p>
              <div className="bg-surface-50/80 dark:bg-surface-800/40 rounded-xl p-3 border border-surface-200/30 dark:border-surface-700/20">
                <p className="text-sm text-surface-600 dark:text-surface-400 italic leading-relaxed">&ldquo;{word.example}&rdquo;</p>
              </div>
              {word.synonyms && word.synonyms.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {word.synonyms.map((syn, j) => (
                    <span key={j} className="px-2 py-0.5 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-md border border-emerald-200/40 dark:border-emerald-800/30">
                      {syn}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
