import { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { AI_MODELS, ChatMessage } from '../types';
import ChatMessageComponent from '../components/ChatMessage';
import UpgradeGate from '../components/UpgradeGate';
import {
  Send, Trash2, Plus, ChevronDown, Sparkles, MessageSquare,
  Loader2, PanelLeft, Bot
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  model: string;
  updatedAt: string;
}

export default function AIAssistantPage() {
  const { user, canAccess } = useAuthStore();

  if (!canAccess('ai_assistant')) {
    return (
      <UpgradeGate
        feature="ai_assistant"
        title="AI Assistant - Premium Feature"
        description="Sign up for a free account to unlock the full AI Assistant with multiple models, conversation history, and intelligent vocabulary help."
      >
        <div />
      </UpgradeGate>
    );
  }

  return <AIAssistantContent />;
}

function AIAssistantContent() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string>('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0].id);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (user) loadConversations();
    else createNewConversation();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations, activeConversation, isLoading]);

  const loadConversations = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('chat_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true });

    if (data) {
      const grouped = data.reduce((acc: Record<string, Conversation>, msg) => {
        if (!acc[msg.conversation_id]) {
          acc[msg.conversation_id] = {
            id: msg.conversation_id,
            title: msg.content.slice(0, 30) + '...',
            messages: [],
            model: msg.model || AI_MODELS[0].id,
            updatedAt: msg.created_at,
          };
        }
        acc[msg.conversation_id].messages.push(msg);
        return acc;
      }, {});
      const convs = Object.values(grouped).sort((a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      setConversations(convs);
      if (convs.length > 0 && !activeConversation) {
        setActiveConversation(convs[0].id);
      }
    }
  };

  const createNewConversation = () => {
    const id = Math.random().toString(36).substring(2, 15);
    const newConv: Conversation = {
      id,
      title: 'New Chat',
      messages: [],
      model: selectedModel,
      updatedAt: new Date().toISOString(),
    };
    setConversations(prev => [newConv, ...prev]);
    setActiveConversation(id);
    if (isMobile) setSidebarOpen(false);
  };

  const getActiveMessages = () => {
    const conv = conversations.find(c => c.id === activeConversation);
    return conv?.messages || [];
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      user_id: user?.id || '',
      conversation_id: activeConversation,
      role: 'user',
      content: input.trim(),
      model: selectedModel,
      created_at: new Date().toISOString(),
    };

    setConversations(prev => prev.map(c =>
      c.id === activeConversation
        ? { ...c, messages: [...c.messages, userMessage], title: c.messages.length === 0 ? input.trim().slice(0, 30) + '...' : c.title }
        : c
    ));
    setInput('');
    setIsLoading(true);

    if (user) {
      await supabase.from('chat_history').insert({
        conversation_id: activeConversation,
        role: 'user',
        content: input.trim(),
        model: selectedModel,
      });
    }

    try {
      const activeMsgs = getActiveMessages();
      const apiMessages = activeMsgs.map(m => ({ role: m.role, content: m.content }));
      apiMessages.push({ role: 'user', content: input.trim() });

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ messages: apiMessages, model: selectedModel }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      const assistantContent = data.choices?.[0]?.message?.content || 'Sorry, I could not process that.';

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        user_id: user?.id || '',
        conversation_id: activeConversation,
        role: 'assistant',
        content: assistantContent,
        model: selectedModel,
        created_at: new Date().toISOString(),
      };

      setConversations(prev => prev.map(c =>
        c.id === activeConversation
          ? { ...c, messages: [...c.messages, assistantMessage] }
          : c
      ));

      if (user) {
        await supabase.from('chat_history').insert({
          conversation_id: activeConversation,
          role: 'assistant',
          content: assistantContent,
          model: selectedModel,
        });
      }
    } catch {
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        user_id: user?.id || '',
        conversation_id: activeConversation,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again or check your connection.',
        model: selectedModel,
        created_at: new Date().toISOString(),
      };
      setConversations(prev => prev.map(c =>
        c.id === activeConversation
          ? { ...c, messages: [...c.messages, errorMessage] }
          : c
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setConversations(prev => prev.map(c =>
      c.id === activeConversation ? { ...c, messages: [] } : c
    ));
  };

  const deleteConversation = (id: string) => {
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (activeConversation === id && filtered.length > 0) {
        setActiveConversation(filtered[0].id);
      } else if (filtered.length === 0) {
        createNewConversation();
      }
      return filtered;
    });
  };

  const activeMessages = getActiveMessages();
  const activeConv = conversations.find(c => c.id === activeConversation);

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-surface-50 dark:bg-surface-950">
      {/* Sidebar */}
      <div
        className={cn(
          'fixed lg:relative inset-y-0 left-0 z-40 w-72 bg-white dark:bg-surface-900 border-r border-surface-200/60 dark:border-surface-800/60 flex flex-col transition-all duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:w-0 lg:opacity-0 lg:overflow-hidden'
        )}
        style={{ top: '4rem', height: 'calc(100vh - 4rem)' }}
      >
        <div className="p-3 border-b border-surface-200/60 dark:border-surface-800/60">
          <button
            onClick={createNewConversation}
            className="w-full btn-primary py-2.5 text-sm"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-0.5 scrollbar-thin">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => {
                setActiveConversation(conv.id);
                if (isMobile) setSidebarOpen(false);
              }}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-200 group',
                activeConversation === conv.id
                  ? 'bg-primary-50/80 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100/80 dark:hover:bg-surface-800/60'
              )}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-60" strokeWidth={1.8} />
              <span className="truncate flex-1 font-medium">{conv.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 hover:text-red-500 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </button>
          ))}
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200/60 dark:border-surface-800/60 bg-white/60 dark:bg-surface-900/60 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="icon-btn-sm lg:hidden"
            >
              <PanelLeft className="w-4 h-4" strokeWidth={2} />
            </button>
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-secondary-500 to-teal-500 flex items-center justify-center shadow-sm">
              <Bot className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <span className="font-semibold text-surface-900 dark:text-surface-100 text-sm">AI Assistant</span>
              {activeConv && (
                <p className="text-[10px] text-surface-400 -mt-0.5 truncate max-w-[120px]">{activeConv.title}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button
                onClick={() => setShowModelDropdown(!showModelDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-100 dark:bg-surface-800/80 rounded-lg text-xs font-medium text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors border border-surface-200/50 dark:border-surface-700/30"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary-500" strokeWidth={2} />
                <span className="hidden sm:inline">
                  {AI_MODELS.find(m => m.id === selectedModel)?.name || 'Select'}
                </span>
                <ChevronDown className="w-3 h-3 text-surface-400" strokeWidth={2.2} />
              </button>
              {showModelDropdown && (
                <div className="absolute right-0 top-full mt-1.5 w-56 bg-white dark:bg-surface-800 border border-surface-200/60 dark:border-surface-700/60 rounded-xl shadow-elevated-lg z-50 overflow-hidden">
                  {AI_MODELS.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => {
                        setSelectedModel(model.id);
                        setShowModelDropdown(false);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-2.5 text-sm transition-colors',
                        selectedModel === model.id
                          ? 'bg-primary-50/80 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300'
                          : 'hover:bg-surface-50 dark:hover:bg-surface-700/60 text-surface-700 dark:text-surface-300'
                      )}
                    >
                      <div className="font-medium text-sm">{model.name}</div>
                      <div className="text-[10px] text-surface-400 mt-0.5">{model.provider}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={clearChat}
              className="icon-btn-sm text-surface-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              title="Clear chat"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-thin bg-surface-50/50 dark:bg-surface-950/50">
          {activeMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-6 sm:p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-2xl flex items-center justify-center mb-6 shadow-[0_8px_24px_rgba(2,132,199,0.25)]">
                <Bot className="w-8 h-8 text-white" strokeWidth={2} />
              </div>
              <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2 tracking-tight">How can I help you today?</h2>
              <p className="text-surface-500 dark:text-surface-400 text-center max-w-md mb-8 text-sm leading-relaxed">
                Ask me about word meanings, vocabulary explanations, grammar questions, writing assistance, or any educational topic.
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5 max-w-lg w-full">
                {[
                  'What does "serendipity" mean?',
                  'Explain the difference between affect and effect',
                  'Help me write a professional email',
                  'Give me synonyms for "beautiful"',
                ].map((suggestion, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(suggestion);
                      textareaRef.current?.focus();
                    }}
                    className="p-3.5 bg-white dark:bg-surface-800/60 rounded-xl text-sm text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700 hover:text-surface-800 dark:hover:text-surface-200 transition-all duration-200 text-left border border-surface-200/30 dark:border-surface-700/20 shadow-sm"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pb-4">
              {activeMessages.map((msg) => (
                <ChatMessageComponent
                  key={msg.id}
                  role={msg.role}
                  content={msg.content}
                />
              ))}
              {isLoading && (
                <ChatMessageComponent
                  role="assistant"
                  content=""
                  isLoading
                />
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-3 sm:p-4 border-t border-surface-200/60 dark:border-surface-800/60 bg-white/60 dark:bg-surface-900/60 backdrop-blur-xl">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-end gap-2 bg-white dark:bg-surface-800/80 border border-surface-200/60 dark:border-surface-700/50 rounded-2xl px-4 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-400/50 transition-all duration-200">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about vocabulary, grammar, or writing..."
                rows={1}
                className="flex-1 bg-transparent border-none outline-none resize-none min-h-[40px] max-h-28 text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 py-2"
                style={{ height: 'auto' }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className={cn(
                  'p-2 rounded-xl transition-all duration-200 flex-shrink-0 mb-0.5',
                  input.trim() && !isLoading
                    ? 'bg-primary-500 text-white hover:bg-primary-400 shadow-[0_2px_8px_rgba(2,132,199,0.3)] hover:shadow-[0_4px_12px_rgba(2,132,199,0.4)]'
                    : 'bg-surface-200 dark:bg-surface-700 text-surface-400 cursor-not-allowed'
                )}
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.2} /> : <Send className="w-4 h-4" strokeWidth={2.2} />}
              </button>
            </div>
            <p className="text-[10px] text-surface-400 text-center mt-2">
              AI can make mistakes. Please verify important information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
