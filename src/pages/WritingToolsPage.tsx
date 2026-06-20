import { useState } from 'react';
import { useAIWriting } from '../hooks/useAIWriting';
import { WRITING_TOOLS, AI_LANGUAGES } from '../types';
import { Send, Loader2, Copy, CheckCircle2, Wand2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function WritingToolsPage() {
  const [selectedTool, setSelectedTool] = useState(WRITING_TOOLS[0].id);
  const [input, setInput] = useState('');
  const [style, setStyle] = useState('standard');
  const [targetLang, setTargetLang] = useState('es');
  const [copied, setCopied] = useState(false);
  const { loading, result, error, callAIWriting, setResult } = useAIWriting();

  const tool = WRITING_TOOLS.find(t => t.id === selectedTool);

  const handleSubmit = async () => {
    if (!input.trim()) return;
    setCopied(false);
    await callAIWriting(input, selectedTool, {
      style: selectedTool === 'paraphraser' ? style : undefined,
      targetLang: selectedTool === 'translator' ? targetLang : undefined,
    });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="page-container max-w-4xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">AI Writing Tools</span>
        </h1>
        <p className="section-subtitle">Powerful AI tools for writing, grammar, and translation</p>
      </div>

      {/* Tool Selection */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-6">
        {WRITING_TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => { setSelectedTool(t.id); setResult(''); }}
            className={cn(
              'glass-card p-4 text-left card-hover transition-all duration-200 border-2',
              selectedTool === t.id
                ? 'border-primary-400/60 bg-primary-50/40 dark:bg-primary-950/15'
                : 'border-transparent'
            )}
          >
            <div className={cn(
              'w-9 h-9 rounded-lg flex items-center justify-center mb-2',
              selectedTool === t.id ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'bg-surface-100 dark:bg-surface-800/60 text-surface-500 dark:text-surface-400'
            )}>
              <Wand2 className="w-4 h-4" strokeWidth={2} />
            </div>
            <div className="text-xs font-semibold text-surface-900 dark:text-surface-100">{t.name}</div>
            <div className="text-[10px] text-surface-500 dark:text-surface-400 mt-0.5 leading-snug">{t.description}</div>
          </button>
        ))}
      </div>

      {/* Tool-specific options */}
      {selectedTool === 'paraphraser' && (
        <div className="glass-card p-4 mb-4">
          <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2 block">Style</label>
          <div className="flex gap-2 flex-wrap">
            {['standard', 'formal', 'casual', 'academic', 'creative'].map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize',
                  style === s ? 'bg-primary-500 text-white' : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedTool === 'translator' && (
        <div className="glass-card p-4 mb-4">
          <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2 block">Target Language</label>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="input-field py-2 text-sm w-48"
          >
            {AI_LANGUAGES.filter(l => l.code !== 'en').map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.nativeName}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-surface-400 mt-1.5">AI auto-detects your input language</p>
        </div>
      )}

      {/* Input */}
      <div className="glass-card p-5 mb-4">
        <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2 block">
          {tool?.name} Input
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Enter text to ${tool?.name.toLowerCase()}...`}
          rows={6}
          className="input-field resize-none text-sm"
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !input.trim()}
          className="btn-primary w-full mt-3"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : <Send className="w-4 h-4" strokeWidth={2} />}
          {tool?.name}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="glass-card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">Result</h3>
            <button
              onClick={handleCopy}
              className="icon-btn-sm"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.2} /> : <Copy className="w-3.5 h-3.5" strokeWidth={2} />}
            </button>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none bg-surface-50/60 dark:bg-surface-800/40 rounded-xl p-4 border border-surface-200/30 dark:border-surface-700/20">
            <pre className="whitespace-pre-wrap font-sans text-sm text-surface-700 dark:text-surface-300 leading-relaxed m-0 p-0 bg-transparent">
              {result}
            </pre>
          </div>
        </div>
      )}

      {error && (
        <div className="glass-card p-4 border-red-200/50 dark:border-red-800/40 bg-red-50/60 dark:bg-red-950/15 mt-4">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
