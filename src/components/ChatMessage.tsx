import { useState } from 'react';
import { Copy, Check, User, Bot } from 'lucide-react';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  isLoading?: boolean;
}

export default function ChatMessageComponent({ role, content, isLoading }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = role === 'user';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      'flex gap-3 sm:gap-4 py-4 sm:py-5 px-4 sm:px-6',
      isUser ? 'flex-row-reverse bg-surface-50/50 dark:bg-surface-900/30' : 'bg-transparent'
    )}>
      <div className={cn(
        'w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm',
        isUser
          ? 'bg-gradient-to-br from-primary-500 to-primary-600'
          : 'bg-gradient-to-br from-secondary-500 to-teal-500'
      )}>
        {isUser ? (
          <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={2.2} />
        ) : (
          <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={2.2} />
        )}
      </div>

      <div className={cn(
        'flex-1 max-w-3xl min-w-0',
        isUser ? 'text-right' : 'text-left'
      )}>
        <div className={cn(
          'inline-block text-left',
          isUser
            ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-[0_2px_8px_rgba(2,132,199,0.2)]'
            : 'text-surface-800 dark:text-surface-200'
        )}>
          {isLoading ? (
            <div className="flex items-center gap-1.5 py-1.5 px-1">
              <div className="w-2 h-2 bg-surface-400 rounded-full animate-typing" />
              <div className="w-2 h-2 bg-surface-400 rounded-full animate-typing" style={{ animationDelay: '0.18s' }} />
              <div className="w-2 h-2 bg-surface-400 rounded-full animate-typing" style={{ animationDelay: '0.36s' }} />
            </div>
          ) : (
            <div className={cn(
              'prose prose-sm max-w-none',
              isUser ? 'prose-invert' : 'dark:prose-invert',
              '[&_p]:my-1.5 [&_p]:leading-relaxed',
              '[&_ul]:my-2 [&_ul]:space-y-1',
              '[&_ol]:my-2 [&_ol]:space-y-1',
              '[&_li]:my-0.5',
              '[&_code]:text-xs [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:bg-surface-100 dark:[&_code]:bg-surface-800',
              '[&_pre]:bg-surface-100 dark:[&_pre]:bg-surface-800 [&_pre]:rounded-xl [&_pre]:p-3',
              '[&_blockquote]:border-l-2 [&_blockquote]:border-primary-400 [&_blockquote]:pl-3 [&_blockquote]:italic',
              '[&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm',
              '[&_strong]:font-semibold',
            )}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && !isLoading && (
          <div className="flex items-center gap-1 mt-1.5 opacity-0 hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={handleCopy}
              className="icon-btn-sm text-surface-400 hover:text-surface-600"
              title="Copy message"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.2} /> : <Copy className="w-3.5 h-3.5" strokeWidth={2} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
