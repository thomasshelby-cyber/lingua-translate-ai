import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { supabase } from '../lib/supabase';
import {
  Send, MessageSquare, HelpCircle, Bug, Lightbulb,
  CheckCircle2, Loader2, Globe, User, AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

type MessageType = 'question' | 'bug' | 'suggestion' | 'other';

const MESSAGE_TYPES: { value: MessageType; label: string; icon: typeof HelpCircle }[] = [
  { value: 'question', label: 'Question', icon: HelpCircle },
  { value: 'bug', label: 'Bug Report', icon: Bug },
  { value: 'suggestion', label: 'Suggestion', icon: Lightbulb },
  { value: 'other', label: 'Other', icon: MessageSquare },
];

export default function SupportPage() {
  const { user, guestUser, displayName, isRegistered } = useAuthStore();
  const [messageType, setMessageType] = useState<MessageType>('question');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const userRegion = guestUser?.region || 'GLOBAL';
  const userId = user?.id || guestUser?.guestId || 'anonymous';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSending(true);
    setError('');

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/support-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          user_id: userId,
          user_type: isRegistered ? 'registered' : 'guest',
          username: displayName,
          email: user?.email || null,
          region: userRegion,
          message_type: messageType,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || 'Failed to send message');
      } else {
        setSent(true);
        setMessage('');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="page-container max-w-2xl">
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="glass-card p-8 sm:p-10 text-center max-w-md w-full">
            <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" strokeWidth={1.8} />
            </div>
            <h2 className="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">Message Sent</h2>
            <p className="text-surface-500 dark:text-surface-400 text-sm leading-relaxed mb-6">
              Your support request has been received. Our team will review it shortly.
            </p>
            <button
              onClick={() => setSent(false)}
              className="btn-secondary"
            >
              Send Another Message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Support</span>
        </h1>
        <p className="section-subtitle">Get help, report bugs, or suggest new features</p>
      </div>

      {/* User context */}
      <div className="glass-card p-4 mb-6 flex items-center gap-3 text-sm">
        <div className="flex items-center gap-2 text-surface-500 dark:text-surface-400">
          <User className="w-4 h-4" strokeWidth={2} />
          <span className="font-medium">{displayName}</span>
        </div>
        <span className="text-surface-300 dark:text-surface-600">|</span>
        <div className="flex items-center gap-1.5 text-surface-500 dark:text-surface-400">
          <Globe className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{userRegion}</span>
        </div>
        <span className={cn(
          'ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
          isRegistered
            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400'
            : 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400'
        )}>
          {isRegistered ? 'Registered' : 'Guest'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Message type selector */}
        <div>
          <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-2">
            Message Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MESSAGE_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setMessageType(type.value)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border',
                  messageType === type.value
                    ? 'bg-primary-50 dark:bg-primary-950/20 border-primary-200 dark:border-primary-800/40 text-primary-700 dark:text-primary-300'
                    : 'bg-white dark:bg-surface-800/60 border-surface-200 dark:border-surface-700/50 text-surface-600 dark:text-surface-400 hover:border-primary-200 dark:hover:border-primary-800/40'
                )}
              >
                <type.icon className="w-4 h-4" strokeWidth={2} />
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Message textarea */}
        <div>
          <label className="block text-xs font-semibold text-surface-600 dark:text-surface-400 uppercase tracking-wider mb-2">
            Your Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={5}
            className="input-field resize-none text-sm"
            placeholder="Describe your issue, question, or suggestion in detail..."
          />
          <p className="text-[11px] text-surface-400 mt-1.5">
            Your message will be formatted by AI and sent to the support team with your user ID and region.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200/60 dark:border-red-800/40 rounded-xl text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={sending || !message.trim()}
          className="w-full btn-primary py-3"
        >
          {sending ? (
            <Loader2 className="w-5 h-5 animate-spin" strokeWidth={2} />
          ) : (
            <>
              <Send className="w-4 h-4" strokeWidth={2} />
              Send Support Message
            </>
          )}
        </button>
      </form>

      {/* FAQ Section */}
      <div className="mt-10">
        <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100 mb-4">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {[
            { q: 'How do I unlock AI features?', a: 'Sign up for a free account to get full access to the AI Assistant, vocabulary saving, and Telegram integration.' },
            { q: 'What can I do as a guest?', a: 'Guest users can use the dictionary, basic translations, and the writing tools. AI Assistant and saving features require a free account.' },
            { q: 'How do I connect Telegram?', a: 'Go to the Telegram page, generate a connection code, and send /link CODE to the bot in Telegram.' },
            { q: 'Is the app free?', a: 'Yes! All features are free for registered users. Guest users have limited access to encourage signup.' },
          ].map((item, i) => (
            <div key={i} className="glass-card p-4">
              <p className="text-sm font-semibold text-surface-800 dark:text-surface-200 mb-1">{item.q}</p>
              <p className="text-sm text-surface-500 dark:text-surface-400">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
