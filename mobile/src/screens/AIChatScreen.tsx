import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, useColorScheme, KeyboardAvoidingView,
  Platform, Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/authStore';
import { sendAIMessage } from '../lib/api';
import type { ChatMessage } from '../lib/api';
import ChatBubble from '../components/ChatBubble';
import { COLORS, RADIUS, SPACING } from '../theme';

const AI_MODELS = [
  { id: 'openai/gpt-3.5-turbo', label: 'GPT-3.5' },
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini' },
  { id: 'anthropic/claude-3-haiku', label: 'Claude Haiku' },
  { id: 'google/gemini-2.0-flash-lite-001', label: 'Gemini Flash' },
  { id: 'deepseek/deepseek-chat', label: 'DeepSeek' },
];

interface Msg extends ChatMessage {
  id: string;
}

export default function AIChatScreen() {
  const isDark = useColorScheme() === 'dark';
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Msg[]>([
    { id: 'welcome', role: 'assistant', content: "Hi! I'm Lingua AI 👋\nAsk me to define words, translate sentences, check grammar, or anything language-related!" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0].id);
  const [showModels, setShowModels] = useState(false);
  const listRef = useRef<FlatList>(null);
  const s = styles(isDark);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    Keyboard.dismiss();

    const userMsg: Msg = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const history = messages
        .filter(m => m.id !== 'welcome')
        .concat(userMsg)
        .map(m => ({ role: m.role, content: m.content }));

      const response = await sendAIMessage(history, selectedModel);
      const botMsg: Msg = { id: (Date.now() + 1).toString(), role: 'assistant', content: response };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      const errMsg: Msg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please check your connection and try again.',
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: "Chat cleared! Ask me anything about language learning 🌍",
    }]);
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>AI Assistant</Text>
          <Text style={s.headerSub}>Powered by {AI_MODELS.find(m => m.id === selectedModel)?.label}</Text>
        </View>
        <View style={s.headerActions}>
          <TouchableOpacity style={s.modelBtn} onPress={() => setShowModels(!showModels)}>
            <Text style={s.modelBtnText}>Model ⌄</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={clearChat} style={s.clearBtn}>
            <Text style={s.clearBtnText}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Model picker */}
      {showModels && (
        <View style={s.modelPicker}>
          {AI_MODELS.map(m => (
            <TouchableOpacity
              key={m.id}
              style={[s.modelOption, selectedModel === m.id && s.modelOptionActive]}
              onPress={() => { setSelectedModel(m.id); setShowModels(false); }}
            >
              <Text style={[s.modelOptionText, selectedModel === m.id && { color: COLORS.primary, fontWeight: '700' }]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Message list */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={m => m.id}
          renderItem={({ item }) => <ChatBubble role={item.role} content={item.content} />}
          contentContainerStyle={s.messageList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListFooterComponent={loading ? (
            <View style={s.typingWrapper}>
              <ChatBubble role="assistant" content="" isTyping />
            </View>
          ) : null}
        />

        {/* Input bar */}
        <View style={s.inputBar}>
          <View style={s.inputRow}>
            <TextInput
              style={s.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask about a word, sentence, grammar…"
              placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
              multiline
              maxLength={2000}
              onSubmitEditing={Platform.OS === 'ios' ? undefined : send}
            />
            <TouchableOpacity
              style={[s.sendBtn, (!input.trim() || loading) && s.sendBtnDisabled]}
              onPress={send}
              disabled={!input.trim() || loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={s.sendIcon}>↑</Text>
              )}
            </TouchableOpacity>
          </View>
          <Text style={s.hint}>Tap ↑ or press Enter to send</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function styles(isDark: boolean) {
  const bg = isDark ? '#0f172a' : '#f8fafc';
  const surface = isDark ? '#1e293b' : '#ffffff';
  const border = isDark ? '#334155' : '#e2e8f0';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const textSub = isDark ? '#94a3b8' : '#64748b';

  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: bg },
    header: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md,
      borderBottomWidth: 1, borderBottomColor: border,
    },
    headerTitle: { fontSize: 20, fontWeight: '700', color: text },
    headerSub: { fontSize: 12, color: textSub, marginTop: 1 },
    headerActions: { flexDirection: 'row', gap: SPACING.sm },
    modelBtn: {
      paddingHorizontal: SPACING.sm, paddingVertical: 6,
      borderRadius: RADIUS.md, backgroundColor: isDark ? '#334155' : '#f1f5f9',
    },
    modelBtnText: { fontSize: 12, fontWeight: '600', color: text },
    clearBtn: { paddingHorizontal: SPACING.sm, paddingVertical: 6, borderRadius: RADIUS.md },
    clearBtnText: { fontSize: 12, color: textSub },
    modelPicker: {
      backgroundColor: surface, borderBottomWidth: 1, borderBottomColor: border,
      paddingVertical: SPACING.sm,
    },
    modelOption: { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.sm },
    modelOptionActive: { backgroundColor: isDark ? '#0c4a6e22' : '#e0f2fe' },
    modelOptionText: { fontSize: 14, color: text },
    messageList: { paddingTop: SPACING.lg, paddingBottom: SPACING.sm },
    typingWrapper: { paddingHorizontal: SPACING.lg },
    inputBar: {
      borderTopWidth: 1, borderTopColor: border,
      paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
    },
    inputRow: {
      flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm,
      backgroundColor: isDark ? '#1e293b' : '#f8fafc',
      borderRadius: RADIUS.xl, borderWidth: 1.5, borderColor: border,
      paddingLeft: SPACING.md, paddingRight: 6, paddingVertical: 6,
    },
    input: { flex: 1, fontSize: 15, color: text, maxHeight: 120, paddingVertical: 6 },
    sendBtn: {
      width: 36, height: 36, borderRadius: 12,
      backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
    },
    sendBtnDisabled: { backgroundColor: isDark ? '#334155' : '#e2e8f0' },
    sendIcon: { color: '#fff', fontSize: 18, fontWeight: '700' },
    hint: { fontSize: 11, color: isDark ? '#334155' : '#cbd5e1', textAlign: 'center', marginTop: 4 },
  });
}
