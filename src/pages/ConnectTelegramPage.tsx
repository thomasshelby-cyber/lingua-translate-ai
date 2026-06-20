import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
import {
  Bot, ExternalLink, Copy, CheckCircle2, Link2, Smartphone,
  AlertCircle, ArrowRight, RefreshCw, Shield, Wifi, WifiOff
} from 'lucide-react';
import { cn } from '../lib/utils';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const VITE_BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined;

async function validateBotToken(): Promise<{ ok: boolean; username?: string; error?: string }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/telegram-bot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ action: 'validate' }),
    });
    const data = await res.json();
    if (data.ok && data.bot?.username) return { ok: true, username: data.bot.username };
    return { ok: false, error: data.error };
  } catch {
    return { ok: false, error: 'Could not reach the edge function.' };
  }
}

export default function ConnectTelegramPage() {
  const { user } = useAuthStore();
  const [connectionCode, setConnectionCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Validate the existing bot token on mount — never creates a new bot
  const [botUsername, setBotUsername] = useState<string | null>(VITE_BOT_USERNAME ?? null);
  const [botReady, setBotReady] = useState<boolean | null>(null); // null = checking

  useEffect(() => {
    validateBotToken().then(({ ok, username }) => {
      if (ok && username) setBotUsername(username);
      setBotReady(ok);
    });
  }, []);

  const telegramUrl = botUsername ? `https://t.me/${botUsername}` : null;

  const generateCode = async () => {
    if (!user) return;
    setLoading(true);

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();

    const { data: existing } = await supabase
      .from('telegram_users')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await supabase
        .from('telegram_users')
        .update({ connection_code: code })
        .eq('user_id', user.id);
    } else {
      await supabase.from('telegram_users').insert({
        user_id: user.id,
        connection_code: code,
        is_connected: false,
      });
    }

    setConnectionCode(code);
    setLoading(false);
  };

  const handleCopyCode = async () => {
    if (!connectionCode) return;
    await navigator.clipboard.writeText(connectionCode);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleCopyLink = async () => {
    if (!telegramUrl) return;
    await navigator.clipboard.writeText(telegramUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleOpenBot = () => {
    if (telegramUrl) window.open(telegramUrl, '_blank');
  };

  const botAvailable = botReady === true && !!telegramUrl;
  const botChecking = botReady === null;

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Connect Telegram</span>
        </h1>
        <p className="section-subtitle">Link your existing Telegram bot in a few simple steps</p>
      </div>

      {/* Bot status card */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0',
            botChecking ? 'bg-surface-100 dark:bg-surface-800/60'
            : botAvailable ? 'bg-blue-50 dark:bg-blue-950/20'
            : 'bg-amber-50 dark:bg-amber-950/20'
          )}>
            {botAvailable ? (
              <Bot className="w-7 h-7 text-blue-600 dark:text-blue-400" strokeWidth={1.8} />
            ) : (
              <AlertCircle className={cn('w-7 h-7', botChecking ? 'text-surface-300' : 'text-amber-500')} strokeWidth={1.8} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <h2 className="text-base font-bold text-surface-900 dark:text-surface-100">
                {botChecking ? 'Checking bot…' : botUsername ? `@${botUsername}` : 'Bot not configured'}
              </h2>
              <span className={cn(
                'flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                botChecking
                  ? 'bg-surface-100 dark:bg-surface-800 text-surface-400 border border-surface-200/50'
                  : botAvailable
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50'
                  : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-200/50'
              )}>
                {botChecking
                  ? <><RefreshCw className="w-3 h-3 animate-spin" strokeWidth={2} /> Checking</>
                  : botAvailable
                  ? <><Wifi className="w-3 h-3" strokeWidth={2} /> Connected</>
                  : <><WifiOff className="w-3 h-3" strokeWidth={2} /> Unavailable</>
                }
              </span>
            </div>
            {botAvailable && telegramUrl ? (
              <p className="text-sm text-surface-500 dark:text-surface-400 font-mono truncate">{telegramUrl}</p>
            ) : !botChecking ? (
              <p className="text-sm text-amber-600 dark:text-amber-400">
                Set <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded text-xs">TELEGRAM_BOT_TOKEN</code> in edge function secrets to connect your existing bot.
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* Open + Copy buttons */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <button
          onClick={handleOpenBot}
          disabled={!botAvailable}
          className={cn('btn-primary py-3.5', !botAvailable && 'opacity-50 cursor-not-allowed')}
          title={!botAvailable ? 'Bot not connected.' : `Open ${telegramUrl}`}
        >
          <Smartphone className="w-[18px] h-[18px]" strokeWidth={2} />
          Open Telegram Bot
        </button>
        <button
          onClick={handleCopyLink}
          disabled={!botAvailable}
          className={cn('btn-secondary py-3.5', !botAvailable && 'opacity-50 cursor-not-allowed')}
          title={!botAvailable ? 'Bot not connected.' : `Copy ${telegramUrl}`}
        >
          {linkCopied ? (
            <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500" strokeWidth={2} />
          ) : (
            <Copy className="w-[18px] h-[18px]" strokeWidth={2} />
          )}
          {linkCopied ? 'Copied!' : 'Copy Bot Link'}
        </button>
      </div>

      {/* Connection instructions */}
      <div className="glass-card p-6 mb-6">
        <h3 className="font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary-500" strokeWidth={2} />
          Connection Instructions
        </h3>
        <ol className="space-y-4">
          {[
            {
              n: 1,
              title: 'Open your existing Telegram Bot',
              desc: botAvailable
                ? `Tap "Open Telegram Bot" above or search for @${botUsername} in Telegram.`
                : 'Connect your existing bot token first (see above).',
            },
            {
              n: 2,
              title: 'Get your connection code',
              desc: user
                ? 'Click "Generate Code" below to receive a unique 6-character code.'
                : 'Sign in to your account first to generate a code.',
            },
            {
              n: 3,
              title: 'Send /link <code> to the bot',
              desc: 'In Telegram, send /start to the bot, then send /link followed by your connection code.',
            },
            {
              n: 4,
              title: "You're connected!",
              desc: 'Your web account and Telegram are now linked. Messages sync automatically.',
            },
          ].map((step) => (
            <li key={step.n} className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {step.n}
              </span>
              <div>
                <p className="text-sm font-semibold text-surface-800 dark:text-surface-200">{step.title}</p>
                <p className="text-xs text-surface-500 dark:text-surface-400 mt-0.5 leading-relaxed">{step.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Generate code section */}
      {user ? (
        <div className="glass-card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary-500" strokeWidth={2} />
            Your Connection Code
          </h3>
          {connectionCode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-surface-50 dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl px-4 py-3 text-center">
                  <span className="text-2xl font-mono font-bold tracking-[0.2em] text-primary-600 dark:text-primary-400">
                    {connectionCode}
                  </span>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="p-3 rounded-xl bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors border border-primary-200/50 dark:border-primary-800/30"
                >
                  {codeCopied ? <CheckCircle2 className="w-5 h-5" strokeWidth={2.2} /> : <Copy className="w-5 h-5" strokeWidth={2} />}
                </button>
              </div>
              <p className="text-xs text-surface-500 dark:text-surface-400">
                In Telegram, send: <code className="font-mono bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded text-surface-700 dark:text-surface-300">/link {connectionCode}</code>
              </p>
              {botAvailable && (
                <button onClick={handleOpenBot} className="w-full btn-primary py-2.5 text-sm">
                  <ExternalLink className="w-4 h-4" strokeWidth={2} />
                  Open Telegram Bot to Link
                </button>
              )}
              <button onClick={generateCode} disabled={loading} className="w-full btn-secondary py-2.5 text-sm">
                <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} strokeWidth={2} />
                Regenerate Code
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-surface-600 dark:text-surface-400">
                Generate a one-time code to securely link your Telegram account.
              </p>
              <button onClick={generateCode} disabled={loading} className="w-full btn-primary py-3">
                {loading ? (
                  <RefreshCw className="w-[18px] h-[18px] animate-spin" strokeWidth={2} />
                ) : (
                  <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2} />
                )}
                Generate Connection Code
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card p-6 text-center">
          <p className="text-sm text-surface-600 dark:text-surface-400 mb-4">Sign in to generate a connection code and link your Telegram account.</p>
          <Link to="/login" className="btn-primary inline-flex">
            <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2} />
            Sign In
          </Link>
        </div>
      )}

      <div className="mt-6 text-center">
        <Link to="/telegram" className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center justify-center gap-1.5">
          <Bot className="w-4 h-4" strokeWidth={2} />
          Go to Telegram Dashboard
        </Link>
      </div>
    </div>
  );
}
