import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
import {
  ExternalLink, RefreshCw, Link2, Bot, MessageCircle, MessageSquare,
  Wifi, WifiOff, Clock, Users, AlertCircle, BookOpen, Trophy,
  Sparkles, Send, Copy, CheckCircle2, ShieldAlert
} from 'lucide-react';
import { cn } from '../lib/utils';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const VITE_BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined;

interface BotInfo {
  username: string;
  first_name: string;
}

interface TelegramUserStatus {
  isConnected: boolean;
  totalMessages: number;
  lastSync: string | null;
  telegramUsername: string | null;
}

interface TelegramMessage {
  id: string;
  message_text: string;
  direction: 'incoming' | 'outgoing';
  created_at: string;
}

async function callBotAction(action: string, extra: Record<string, unknown> = {}) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/telegram-bot`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ action, ...extra }),
  });
  return res.json();
}

export default function TelegramPage() {
  const { user } = useAuthStore();

  // Bot validation state
  const [botInfo, setBotInfo] = useState<BotInfo | null>(null);
  const [botError, setBotError] = useState<string | null>(null);
  const [validating, setValidating] = useState(true);

  // User connection state
  const [userStatus, setUserStatus] = useState<TelegramUserStatus>({
    isConnected: false,
    totalMessages: 0,
    lastSync: null,
    telegramUsername: null,
  });
  const [messages, setMessages] = useState<TelegramMessage[]>([]);
  const [syncing, setSyncing] = useState(false);

  // Copy state
  const [linkCopied, setLinkCopied] = useState(false);

  // ── Validate the existing bot token against Telegram's getMe ──────────────
  const validateBot = useCallback(async () => {
    setValidating(true);
    setBotError(null);
    try {
      const data = await callBotAction('validate');
      if (data.ok && data.bot) {
        setBotInfo(data.bot);
      } else {
        setBotError(data.error || 'Unknown error validating bot token.');
      }
    } catch {
      setBotError('Could not reach the edge function. Check your deployment.');
    }
    setValidating(false);
  }, []);

  // ── Load user's Telegram connection status ─────────────────────────────────
  const loadUserStatus = useCallback(async () => {
    if (!user) return;
    const { data: tu } = await supabase
      .from('telegram_users')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (tu) {
      const { count } = await supabase
        .from('telegram_messages')
        .select('*', { count: 'exact', head: true })
        .eq('telegram_chat_id', tu.telegram_chat_id);

      setUserStatus({
        isConnected: tu.is_connected,
        totalMessages: count || 0,
        lastSync: tu.updated_at,
        telegramUsername: tu.telegram_username,
      });

      const { data: msgs } = await supabase
        .from('telegram_messages')
        .select('*')
        .eq('telegram_chat_id', tu.telegram_chat_id)
        .order('created_at', { ascending: false })
        .limit(20);
      if (msgs) setMessages(msgs);
    }
  }, [user]);

  useEffect(() => {
    validateBot();
  }, [validateBot]);

  useEffect(() => {
    loadUserStatus();
  }, [loadUserStatus]);

  const handleSync = async () => {
    setSyncing(true);
    await loadUserStatus();
    setSyncing(false);
  };

  const telegramUrl = botInfo
    ? `https://t.me/${botInfo.username}`
    : VITE_BOT_USERNAME
    ? `https://t.me/${VITE_BOT_USERNAME}`
    : null;

  const handleOpenBot = () => {
    if (telegramUrl) window.open(telegramUrl, '_blank');
  };

  const handleCopyLink = async () => {
    if (!telegramUrl) return;
    await navigator.clipboard.writeText(telegramUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const displayUsername = botInfo?.username ?? VITE_BOT_USERNAME ?? null;

  const botCommands = [
    { icon: BookOpen,    command: '/dictionary', desc: 'Look up any word with AI fallback',  example: '/dictionary serendipity' },
    { icon: Trophy,      command: '/quiz',        desc: 'Generate a vocabulary quiz',          example: '/quiz medium' },
    { icon: Sparkles,    command: '/wordoftheday',desc: "Get today's featured word",           example: '/wordoftheday' },
    { icon: Send,        command: '/translate',   desc: 'Translate or correct any text',       example: '/translate Bonjour' },
    { icon: MessageSquare, command: '/history',   desc: 'View your chat history',              example: '/history' },
    { icon: Link2,       command: '/link',        desc: 'Link your website account',           example: '/link ABC123' },
  ];

  return (
    <div className="page-container max-w-4xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Telegram Integration</span>
        </h1>
        <p className="section-subtitle">Connect your existing Telegram bot for seamless learning on the go</p>
      </div>

      {/* ── Bot validation status ─────────────────────────────────────────── */}
      {validating ? (
        <div className="glass-card p-6 mb-6 flex items-center gap-4 animate-pulse">
          <div className="w-14 h-14 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center flex-shrink-0">
            <Bot className="w-7 h-7 text-surface-300 dark:text-surface-600" strokeWidth={1.8} />
          </div>
          <div className="space-y-2 flex-1">
            <div className="h-4 w-48 bg-surface-200 dark:bg-surface-700 rounded-lg" />
            <div className="h-3 w-64 bg-surface-100 dark:bg-surface-800 rounded-lg" />
          </div>
        </div>
      ) : botError ? (
        /* Token missing or invalid */
        <div className="glass-card p-6 mb-6 border border-red-200/60 dark:border-red-800/40 bg-red-50/40 dark:bg-red-950/10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-7 h-7 text-red-500" strokeWidth={1.8} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold text-red-700 dark:text-red-400">Bot token invalid or missing</h2>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200/50">
                  <WifiOff className="w-3 h-3" strokeWidth={2} /> Disconnected
                </span>
              </div>
              <p className="text-sm text-red-600 dark:text-red-400 leading-relaxed mb-4">{botError}</p>

              {/* Recovery instructions */}
              <div className="p-4 rounded-xl bg-white/60 dark:bg-surface-800/60 border border-red-200/40 dark:border-red-800/30 space-y-2 text-sm">
                <p className="font-semibold text-surface-800 dark:text-surface-200">How to restore your existing bot:</p>
                <ol className="space-y-1.5 text-surface-600 dark:text-surface-400 list-none">
                  {[
                    'Open Telegram and start a chat with @BotFather',
                    'Send /mybots and select your existing bot',
                    'Tap "API Token" to copy your original token',
                    'Add TELEGRAM_BOT_TOKEN = <your token> to the edge function secrets',
                    'Do NOT use /newbot — this recovers the old one',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <button
                onClick={validateBot}
                className="mt-4 btn-secondary text-sm py-2"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={2} />
                Retry Connection
              </button>
            </div>
          </div>
        </div>
      ) : botInfo ? (
        /* Token valid — show real bot info */
        <div className="glass-card p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/8 to-cyan-400/8 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center flex-shrink-0">
              <Wifi className="w-7 h-7 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2.5 flex-wrap mb-0.5">
                <h2 className="text-lg font-bold text-surface-900 dark:text-surface-100">
                  @{botInfo.username}
                </h2>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Connected to existing bot
                </span>
              </div>
              <p className="text-sm text-surface-500 dark:text-surface-400">{botInfo.first_name}</p>
              {telegramUrl && (
                <p className="text-[10px] text-surface-400 font-mono mt-0.5">{telegramUrl}</p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Stats row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          {
            icon: Bot,
            bg: 'bg-blue-50/80 dark:bg-blue-950/20',
            color: 'text-blue-600 dark:text-blue-400',
            value: validating ? '…' : botInfo ? 'Online' : 'Offline',
            label: 'Bot Status',
          },
          {
            icon: Users,
            bg: 'bg-violet-50/80 dark:bg-violet-950/20',
            color: 'text-violet-600 dark:text-violet-400',
            value: userStatus.isConnected ? '1' : '0',
            label: 'Linked',
          },
          {
            icon: MessageSquare,
            bg: 'bg-amber-50/80 dark:bg-amber-950/20',
            color: 'text-amber-600 dark:text-amber-400',
            value: userStatus.totalMessages,
            label: 'Messages',
          },
          {
            icon: Clock,
            bg: 'bg-emerald-50/80 dark:bg-emerald-950/20',
            color: 'text-emerald-600 dark:text-emerald-400',
            value: userStatus.lastSync ? new Date(userStatus.lastSync).toLocaleDateString() : 'Never',
            label: 'Last Sync',
          },
        ].map(({ icon: Icon, bg, color, value, label }) => (
          <div key={label} className="glass-card p-4 text-center">
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2', bg)}>
              <Icon className={cn('w-4 h-4', color)} strokeWidth={2} />
            </div>
            <div className="text-lg font-bold text-surface-900 dark:text-surface-100">{value}</div>
            <div className="text-[10px] text-surface-500 font-medium uppercase tracking-wider">{label}</div>
          </div>
        ))}
      </div>

      {/* ── 3 Action buttons ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <button
          onClick={handleOpenBot}
          disabled={!telegramUrl || !!botError}
          className={cn('btn-primary py-4 text-sm', (!telegramUrl || botError) && 'opacity-50 cursor-not-allowed')}
          title={!telegramUrl ? 'Bot not configured' : `Open @${displayUsername}`}
        >
          <ExternalLink className="w-5 h-5" strokeWidth={2} />
          Open Telegram Bot
        </button>

        <Link to="/connect-telegram" className="btn-secondary py-4 text-sm flex items-center justify-center gap-2">
          <Link2 className="w-5 h-5" strokeWidth={2} />
          Connect Account
        </Link>

        <button
          onClick={handleSync}
          disabled={syncing}
          className="btn-secondary py-4 text-sm"
        >
          <RefreshCw className={cn('w-5 h-5', syncing && 'animate-spin')} strokeWidth={2} />
          {syncing ? 'Syncing…' : 'Sync Chat'}
        </button>
      </div>

      {/* Copy link row */}
      {telegramUrl && !botError && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-50 dark:bg-surface-800/40 border border-surface-200/40 dark:border-surface-700/30 mb-8">
          <span className="text-xs font-mono text-surface-500 dark:text-surface-400 flex-1 truncate">{telegramUrl}</span>
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-500 transition-colors flex-shrink-0"
          >
            {linkCopied ? (
              <><CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} /> Copied</>
            ) : (
              <><Copy className="w-3.5 h-3.5" strokeWidth={2} /> Copy Link</>
            )}
          </button>
        </div>
      )}

      {/* ── Recent messages ───────────────────────────────────────────────── */}
      {messages.length > 0 && (
        <div className="glass-card p-5 mb-8">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
            </div>
            <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">Recent Conversations</h3>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'p-3 rounded-xl text-sm',
                  msg.direction === 'incoming'
                    ? 'bg-surface-50/80 dark:bg-surface-800/40 border border-surface-200/30 dark:border-surface-700/20'
                    : 'bg-primary-50/40 dark:bg-primary-950/15 border border-primary-200/30 dark:border-primary-800/20'
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className={cn(
                    'text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded',
                    msg.direction === 'incoming'
                      ? 'bg-surface-200/60 dark:bg-surface-700 text-surface-500'
                      : 'bg-primary-200/40 dark:bg-primary-800/30 text-primary-600 dark:text-primary-400'
                  )}>
                    {msg.direction === 'incoming' ? 'You' : 'Bot'}
                  </span>
                  <span className="text-[10px] text-surface-400">{new Date(msg.created_at).toLocaleString()}</span>
                </div>
                <p className="text-surface-700 dark:text-surface-300 leading-relaxed">{msg.message_text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Bot commands reference ─────────────────────────────────────────── */}
      <div>
        <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2">
          <Bot className="w-4 h-4 text-surface-400" strokeWidth={2} />
          Available Bot Commands
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {botCommands.map((feature, i) => (
            <div key={i} className="glass-card p-4 card-hover group">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-lg bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center group-hover:bg-primary-50 dark:group-hover:bg-primary-950/20 transition-colors">
                  <feature.icon className="w-4 h-4 text-surface-500 dark:text-surface-400 group-hover:text-primary-600 transition-colors" strokeWidth={2} />
                </div>
                <code className="text-xs font-mono font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/20 px-2 py-0.5 rounded">{feature.command}</code>
              </div>
              <p className="text-sm text-surface-600 dark:text-surface-400 mb-1">{feature.desc}</p>
              <p className="text-[10px] text-surface-400 font-mono">{feature.example}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Not signed in nudge */}
      {!user && (
        <div className="mt-8 p-4 rounded-xl bg-primary-50/50 dark:bg-primary-950/15 border border-primary-200/40 dark:border-primary-800/30 flex items-center justify-between gap-4">
          <p className="text-sm text-primary-700 dark:text-primary-400">Sign in to link your Telegram account and sync conversations.</p>
          <Link to="/login" className="btn-primary text-sm py-2 flex-shrink-0">Sign In</Link>
        </div>
      )}
    </div>
  );
}
