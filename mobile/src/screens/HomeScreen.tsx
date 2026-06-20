import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { getSearchHistory } from '../lib/api';
import { COLORS, RADIUS, SPACING } from '../theme';
import { useFocusEffect } from '@react-navigation/native';

const QUICK_WORDS = ['resilience', 'ephemeral', 'serendipity', 'eloquent'];
const QUICK_SENTENCES = [
  'I am going to school',
  'translate Bonjour',
  'grammar check: she go to store',
];

export default function HomeScreen() {
  const isDark = useColorScheme() === 'dark';
  const navigation = useNavigation<any>();
  const { user, profile } = useAuthStore();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const s = styles(isDark);

  useFocusEffect(useCallback(() => {
    if (user) {
      getSearchHistory(user.id).then(data => setRecentSearches(data.slice(0, 6).map((d: { word: string }) => d.word)));
    }
  }, [user]));

  const goSearch = (q: string) => {
    navigation.navigate('Dictionary', { initialQuery: q || query });
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>{greeting()}{user ? `, ${(profile?.full_name || user.email?.split('@')[0])}` : ''}!</Text>
            <Text style={s.tagline}>Lingua Translate AI</Text>
          </View>
          <View style={s.logoMark}>
            <Text style={s.logoText}>L</Text>
          </View>
        </View>

        {/* Search hero */}
        <View style={s.searchCard}>
          <Text style={s.searchTitle}>What would you like to learn?</Text>
          <View style={s.inputRow}>
            <Text style={s.searchIcon}>🔍</Text>
            <TextInput
              style={s.input}
              value={query}
              onChangeText={setQuery}
              placeholder="Type a word or sentence…"
              placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
              onSubmitEditing={() => goSearch(query)}
              returnKeyType="search"
            />
          </View>
          <View style={s.searchBtns}>
            <TouchableOpacity style={s.btnPrimary} onPress={() => goSearch(query)} activeOpacity={0.85}>
              <Text style={s.btnPrimaryText}>Search Dictionary</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.btnSecondary}
              onPress={() => { navigation.navigate('AIChat'); }}
              activeOpacity={0.85}
            >
              <Text style={s.btnSecondaryText}>Ask AI ✨</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick access */}
        <Text style={s.sectionTitle}>Quick Access</Text>
        <View style={s.quickGrid}>
          {[
            { label: 'Dictionary', icon: '📖', tab: 'Dictionary' },
            { label: 'AI Chat', icon: '✨', tab: 'AIChat' },
            { label: 'Telegram', icon: '✈️', tab: 'Telegram' },
            { label: 'Profile', icon: '👤', tab: 'Profile' },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              style={s.quickItem}
              onPress={() => navigation.navigate(item.tab)}
              activeOpacity={0.8}
            >
              <Text style={s.quickIcon}>{item.icon}</Text>
              <Text style={s.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Try these */}
        <Text style={s.sectionTitle}>Try These</Text>
        <View style={s.trySection}>
          <Text style={s.trySubTitle}>Words</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.horizontalScroll}>
            {QUICK_WORDS.map(w => (
              <TouchableOpacity key={w} style={s.tryChip} onPress={() => goSearch(w)}>
                <Text style={s.tryChipText}>{w}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={[s.trySubTitle, { marginTop: SPACING.sm }]}>Sentences</Text>
          {QUICK_SENTENCES.map(q => (
            <TouchableOpacity key={q} style={s.sentenceChip} onPress={() => goSearch(q)}>
              <Text style={s.sentenceChipText}>"{q}"</Text>
              <Text style={s.arrowText}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <View style={s.recentSection}>
            <Text style={s.sectionTitle}>Recent Searches</Text>
            <View style={s.recentChips}>
              {recentSearches.map((w, i) => (
                <TouchableOpacity key={i} style={s.recentChip} onPress={() => goSearch(w)}>
                  <Text style={s.recentChipText}>{w}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Auth CTA */}
        {!user && (
          <View style={s.authCard}>
            <Text style={s.authTitle}>Create a free account</Text>
            <Text style={s.authSub}>Track your progress, save words, and sync with Telegram.</Text>
            <TouchableOpacity style={s.authBtn} onPress={() => navigation.navigate('Auth')}>
              <Text style={s.authBtnText}>Get Started →</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    scroll: { padding: SPACING.xl, paddingBottom: 100 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xl },
    greeting: { fontSize: 14, color: textSub, marginBottom: 2 },
    tagline: { fontSize: 22, fontWeight: '800', color: text },
    logoMark: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    logoText: { color: '#fff', fontSize: 20, fontWeight: '800' },
    searchCard: { backgroundColor: surface, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: border, marginBottom: SPACING.xl },
    searchTitle: { fontSize: 16, fontWeight: '600', color: text, marginBottom: SPACING.md },
    inputRow: {
      flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
      borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: border,
      paddingHorizontal: SPACING.md, marginBottom: SPACING.md,
    },
    searchIcon: { fontSize: 16 },
    input: { flex: 1, fontSize: 15, color: text, paddingVertical: 12 },
    searchBtns: { flexDirection: 'row', gap: SPACING.sm },
    btnPrimary: { flex: 1, backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
    btnPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    btnSecondary: { flex: 1, backgroundColor: isDark ? '#1e2d3d' : '#e0f2fe', borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: isDark ? '#0369a1' : '#bae6fd' },
    btnSecondaryText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
    sectionTitle: { fontSize: 12, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
    quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.xl },
    quickItem: { width: '47%', backgroundColor: surface, borderRadius: RADIUS.xl, borderWidth: 1, borderColor: border, padding: SPACING.lg, alignItems: 'center', gap: SPACING.sm },
    quickIcon: { fontSize: 28 },
    quickLabel: { fontSize: 14, fontWeight: '600', color: text },
    trySection: { backgroundColor: surface, borderRadius: RADIUS.xl, padding: SPACING.lg, borderWidth: 1, borderColor: border, marginBottom: SPACING.xl },
    trySubTitle: { fontSize: 11, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: SPACING.sm },
    horizontalScroll: { marginBottom: SPACING.sm },
    tryChip: { backgroundColor: isDark ? '#0f172a' : '#f8fafc', borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, marginRight: SPACING.sm, borderWidth: 1, borderColor: border },
    tryChipText: { fontSize: 13, color: text, fontWeight: '500' },
    sentenceChip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderTopWidth: 1, borderTopColor: border },
    sentenceChipText: { fontSize: 13, color: textSub, flex: 1 },
    arrowText: { color: textSub, fontSize: 18 },
    recentSection: { marginBottom: SPACING.xl },
    recentChips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
    recentChip: { backgroundColor: surface, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderWidth: 1, borderColor: border },
    recentChipText: { fontSize: 13, color: text },
    authCard: { backgroundColor: isDark ? '#1e2d3d' : '#e0f2fe', borderRadius: RADIUS.xl, padding: SPACING.xl, borderWidth: 1, borderColor: isDark ? '#0369a1' : '#bae6fd' },
    authTitle: { fontSize: 18, fontWeight: '700', color: text, marginBottom: 4 },
    authSub: { fontSize: 13, color: textSub, lineHeight: 19, marginBottom: SPACING.lg },
    authBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
    authBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  });
}
