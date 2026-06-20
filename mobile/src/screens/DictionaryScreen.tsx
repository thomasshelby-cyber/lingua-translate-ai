import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, useColorScheme, Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../store/authStore';
import { lookupDictionary, getSearchHistory, addSearchHistory, deleteSearchHistoryItem } from '../lib/api';
import type { DictionaryResponse } from '../lib/api';
import WordCard from '../components/WordCard';
import { COLORS, RADIUS, SPACING } from '../theme';
import { useFocusEffect } from '@react-navigation/native';

const POPULAR = ['serendipity', 'ephemeral', 'resilience', 'eloquent', 'ubiquitous', 'mellifluous'];

export default function DictionaryScreen() {
  const isDark = useColorScheme() === 'dark';
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [result, setResult] = useState<DictionaryResponse | null>(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<{ id: string; word: string }[]>([]);
  const s = styles(isDark);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    const data = await getSearchHistory(user.id);
    setHistory(data);
  }, [user]);

  useFocusEffect(useCallback(() => { loadHistory(); }, [loadHistory]));

  const search = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setResult(null);
    setError('');
    const wc = trimmed.split(/\s+/).length;
    setLoadingStage(wc > 4 ? 'Analyzing with AI…' : wc > 1 ? 'Analyzing phrase…' : 'Searching dictionary…');
    try {
      const res = await lookupDictionary(trimmed);
      setResult(res);
      if (user && res.searchTerm) {
        await addSearchHistory(res.searchTerm, res.results.length);
        loadHistory();
      }
    } catch {
      setError('Search failed. Check your connection and try again.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const removeHistory = async (id: string) => {
    if (!user) return;
    setHistory(prev => prev.filter(h => h.id !== id));
    try { await deleteSearchHistoryItem(id, user.id); } catch { loadHistory(); }
  };

  const renderResult = () => {
    if (!result || result.results.length === 0) {
      return (
        <View style={s.emptyState}>
          <Text style={s.emptyIcon}>🔍</Text>
          <Text style={s.emptyTitle}>No results found</Text>
          <Text style={s.emptySubtitle}>Try a different spelling or a full sentence for AI analysis.</Text>
        </View>
      );
    }

    return result.results.map((r, i) => {
      if ('source' in r && r.source === 'ai_sentence') {
        return (
          <View key={i} style={s.sentenceCard}>
            <View style={[s.sourceBadge, { backgroundColor: isDark ? '#0c4a6e33' : '#e0f2fe' }]}>
              <Text style={[s.sourceBadgeText, { color: '#0284c7' }]}>AI Sentence Analysis</Text>
            </View>
            <Text style={s.detectedLang}>{r.detected_language} detected</Text>
            <View style={s.sentenceBox}>
              <Text style={s.boxLabel}>Original</Text>
              <Text style={s.boxText}>"{r.original}"</Text>
            </View>
            <View style={s.sentenceRow}>
              <Text style={s.sentenceLabel}>{r.translation_note || 'Translation'}</Text>
              <Text style={s.sentenceValue}>{r.translation}</Text>
            </View>
            {r.corrected && r.corrected !== r.original && (
              <View style={[s.sentenceBox, { backgroundColor: isDark ? '#052e1633' : '#f0fdf4', borderColor: isDark ? '#166534' : '#bbf7d0' }]}>
                <Text style={[s.boxLabel, { color: '#16a34a' }]}>Corrected</Text>
                <Text style={[s.boxText, { color: isDark ? '#86efac' : '#166534' }]}>"{r.corrected}"</Text>
                {r.correction_notes ? <Text style={s.correctionNote}>{r.correction_notes}</Text> : null}
              </View>
            )}
            <View style={s.sentenceRow}>
              <Text style={s.sentenceLabel}>Meaning</Text>
              <Text style={s.sentenceValue}>{r.meaning}</Text>
            </View>
            {r.key_vocabulary?.length > 0 && (
              <View style={s.vocabSection}>
                <Text style={s.vocabLabel}>Key Vocabulary</Text>
                {r.key_vocabulary.map((kv, j) => (
                  <View key={j} style={s.vocabItem}>
                    <Text style={s.vocabWord}>{kv.word}</Text>
                    <Text style={s.vocabMeaning}>{kv.meaning}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        );
      }

      const w = r as { word: string; definition: string; part_of_speech?: string; pronunciation?: string; example_sentences?: string[]; synonyms?: string[]; source?: 'database' | 'dictionary_api' | 'ai' };
      return (
        <WordCard
          key={i}
          word={w.word}
          definition={w.definition}
          partOfSpeech={w.part_of_speech}
          pronunciation={w.pronunciation}
          examples={w.example_sentences}
          synonyms={w.synonyms}
          source={w.source}
        />
      );
    });
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Dictionary</Text>
        <Text style={s.headerSub}>Search word or paste a sentence</Text>
      </View>

      {/* Search bar */}
      <View style={s.searchBar}>
        <Text style={s.searchIcon}>🔍</Text>
        <TextInput
          style={s.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder='Search or type a sentence…'
          placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
          onSubmitEditing={() => search(query)}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResult(null); }} style={s.clearBtn}>
            <Text style={s.clearText}>✕</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={s.searchBtn} onPress={() => search(query)} activeOpacity={0.85}>
          <Text style={s.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Try example chips */}
      <View style={s.chipRow}>
        {['apple', 'I love learning', 'translate Bonjour'].map(ex => (
          <TouchableOpacity key={ex} style={s.chip} onPress={() => { setQuery(ex); search(ex); }}>
            <Text style={s.chipText}>"{ex}"</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={s.listContent}
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <>
            {/* Loading */}
            {loading && (
              <View style={s.loadingState}>
                <ActivityIndicator color={COLORS.primary} size="large" />
                <Text style={s.loadingText}>{loadingStage || 'Searching…'}</Text>
              </View>
            )}

            {/* Error */}
            {!loading && error !== '' && (
              <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>
            )}

            {/* Results */}
            {!loading && result && renderResult()}

            {/* History + popular (shown when no active search) */}
            {!loading && !result && error === '' && (
              <>
                {history.length > 0 && (
                  <View style={s.section}>
                    <Text style={s.sectionTitle}>Recent Searches</Text>
                    <View style={s.historyWrap}>
                      {history.map(h => (
                        <View key={h.id} style={s.historyChip}>
                          <TouchableOpacity onPress={() => { setQuery(h.word); search(h.word); }}>
                            <Text style={s.historyText}>{h.word}</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => removeHistory(h.id)} style={s.historyDel}>
                            <Text style={s.historyDelText}>✕</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
                <View style={s.section}>
                  <Text style={s.sectionTitle}>Popular Words</Text>
                  <View style={s.popularGrid}>
                    {POPULAR.map(w => (
                      <TouchableOpacity key={w} style={s.popularItem} onPress={() => { setQuery(w); search(w); }} activeOpacity={0.8}>
                        <Text style={s.popularText}>{w}</Text>
                        <Text style={s.popularArrow}>›</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            )}
          </>
        }
        data={[]}
        renderItem={null}
      />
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
    header: { paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
    headerTitle: { fontSize: 26, fontWeight: '700', color: text },
    headerSub: { fontSize: 13, color: textSub, marginTop: 2 },
    searchBar: {
      flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
      marginHorizontal: SPACING.lg, marginBottom: SPACING.sm,
      backgroundColor: surface, borderRadius: RADIUS.xl, borderWidth: 1.5,
      borderColor: border, paddingHorizontal: SPACING.md, paddingRight: 6,
    },
    searchIcon: { fontSize: 16 },
    searchInput: { flex: 1, fontSize: 15, color: text, paddingVertical: 14 },
    clearBtn: { padding: SPACING.sm },
    clearText: { color: textSub, fontSize: 12 },
    searchBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, paddingVertical: 8 },
    searchBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
    chip: { backgroundColor: isDark ? '#1e293b' : '#f1f5f9', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: border },
    chipText: { fontSize: 11, color: textSub },
    listContent: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
    loadingState: { alignItems: 'center', paddingVertical: 48, gap: 12 },
    loadingText: { color: textSub, fontSize: 14 },
    errorBox: { backgroundColor: isDark ? '#450a0a' : '#fee2e2', borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
    errorText: { color: isDark ? '#fca5a5' : '#dc2626', fontSize: 13 },
    emptyState: { alignItems: 'center', paddingVertical: 48 },
    emptyIcon: { fontSize: 36, marginBottom: SPACING.md },
    emptyTitle: { fontSize: 17, fontWeight: '600', color: text, marginBottom: 6 },
    emptySubtitle: { fontSize: 13, color: textSub, textAlign: 'center', lineHeight: 19 },
    section: { marginBottom: SPACING.xl },
    sectionTitle: { fontSize: 13, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
    historyWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    historyChip: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: surface, borderRadius: RADIUS.md,
      paddingLeft: SPACING.md, paddingRight: SPACING.sm, paddingVertical: 7,
      borderWidth: 1, borderColor: border, gap: 6,
    },
    historyText: { fontSize: 13, color: text },
    historyDel: { padding: 2 },
    historyDelText: { fontSize: 10, color: textSub },
    popularGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    popularItem: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      backgroundColor: surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: border,
      paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, minWidth: '47%', flex: 1,
    },
    popularText: { fontSize: 13, color: text, fontWeight: '500' },
    popularArrow: { color: textSub, fontSize: 18 },
    sentenceCard: { backgroundColor: surface, borderRadius: RADIUS.xl, padding: SPACING.lg, borderWidth: 1, borderColor: border, marginBottom: SPACING.md },
    sourceBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full, marginBottom: 6 },
    sourceBadgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    detectedLang: { fontSize: 12, color: textSub, marginBottom: SPACING.sm },
    sentenceBox: {
      backgroundColor: isDark ? '#1e293b' : '#f8fafc', borderRadius: RADIUS.md,
      padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: border,
    },
    boxLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: textSub, marginBottom: 4 },
    boxText: { fontSize: 14, color: text, fontStyle: 'italic' },
    correctionNote: { fontSize: 12, color: '#16a34a', marginTop: 4 },
    sentenceRow: { marginBottom: SPACING.sm },
    sentenceLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: textSub, marginBottom: 4 },
    sentenceValue: { fontSize: 15, color: text, lineHeight: 22 },
    vocabSection: { marginTop: SPACING.sm },
    vocabLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, color: textSub, marginBottom: SPACING.sm },
    vocabItem: { backgroundColor: isDark ? '#0f172a' : '#f8fafc', borderRadius: RADIUS.md, padding: SPACING.sm, marginBottom: 6 },
    vocabWord: { fontSize: 14, fontWeight: '600', color: text },
    vocabMeaning: { fontSize: 12, color: textSub, marginTop: 2 },
  });
}
