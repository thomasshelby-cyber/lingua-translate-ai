import { useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { useLanguageStore, UI_LANGUAGES } from '../stores/languageStore';
import { cn } from '../lib/utils';

export default function LanguageSwitcher() {
  const { uiLang, setUILang } = useLanguageStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const currentLang = UI_LANGUAGES.find(l => l.code === uiLang);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="glass-icon-btn flex items-center gap-1"
        title="UI Language"
      >
        <Globe className="w-[18px] h-[18px]" strokeWidth={1.8} />
        <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider">
          {currentLang?.code}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-52 glass-dropdown animate-glass-in z-50">
          <div className="p-2 border-b border-white/10 dark:border-white/5">
            <p className="text-[10px] font-bold text-surface-400 uppercase tracking-wider px-2">
              Interface Language
            </p>
          </div>
          <div className="p-1.5 space-y-0.5">
            {UI_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => { setUILang(lang.code); setOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  uiLang === lang.code
                    ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                )}
              >
                <span className="text-lg leading-none">{lang.flag}</span>
                <span className="flex-1 text-left">{lang.nativeName}</span>
                {uiLang === lang.code && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500 shadow-[0_0_6px_rgba(14,165,233,0.6)]" />
                )}
              </button>
            ))}
          </div>
          <div className="p-2 border-t border-white/10 dark:border-white/5">
            <p className="text-[10px] text-surface-400 px-2 leading-relaxed">
              This changes menus and labels only. AI and search work in any language automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
