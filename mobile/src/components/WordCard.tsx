import React from 'react';
import { View, Text, StyleSheet, useColorScheme, TouchableOpacity } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme';

interface Props {
  word: string;
  definition: string;
  partOfSpeech?: string;
  pronunciation?: string;
  examples?: string[];
  synonyms?: string[];
  source?: 'database' | 'dictionary_api' | 'ai';
  onPress?: () => void;
}

export default function WordCard({ word, definition, partOfSpeech, pronunciation, examples, synonyms, source, onPress }: Props) {
  const isDark = useColorScheme() === 'dark';
  const s = localStyles(isDark);

  const sourceColor = source === 'database'
    ? { bg: '#dcfce7', text: '#16a34a', label: 'Local Dictionary' }
    : source === 'ai'
    ? { bg: '#ede9fe', text: '#7c3aed', label: 'AI Explanation' }
    : { bg: '#e0f2fe', text: '#0284c7', label: 'Dictionary API' };

  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.85}>
      {/* Source badge */}
      <View style={[s.badge, { backgroundColor: isDark ? `${sourceColor.text}22` : sourceColor.bg }]}>
        <Text style={[s.badgeText, { color: sourceColor.text }]}>{sourceColor.label}</Text>
      </View>

      {/* Word header */}
      <View style={s.headerRow}>
        <Text style={s.word}>{word}</Text>
        {partOfSpeech && (
          <View style={s.posBadge}>
            <Text style={s.posText}>{partOfSpeech}</Text>
          </View>
        )}
      </View>
      {pronunciation && <Text style={s.pronunciation}>{pronunciation}</Text>}

      {/* Definition */}
      <Text style={s.definition}>{definition}</Text>

      {/* Examples */}
      {examples && examples.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>Examples</Text>
          {examples.slice(0, 2).map((ex, i) => (
            <Text key={i} style={s.example}>• {ex}</Text>
          ))}
        </View>
      )}

      {/* Synonyms */}
      {synonyms && synonyms.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionLabel}>Synonyms</Text>
          <View style={s.chipRow}>
            {synonyms.slice(0, 5).map((syn, i) => (
              <View key={i} style={s.synChip}>
                <Text style={s.synChipText}>{syn}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

function localStyles(isDark: boolean) {
  return StyleSheet.create({
    card: {
      backgroundColor: isDark ? '#1e293b' : '#ffffff',
      borderRadius: RADIUS.xl,
      padding: SPACING.lg,
      borderWidth: 1,
      borderColor: isDark ? '#334155' : '#e2e8f0',
      marginBottom: SPACING.md,
    },
    badge: {
      alignSelf: 'flex-start',
      paddingHorizontal: SPACING.sm,
      paddingVertical: 3,
      borderRadius: RADIUS.full,
      marginBottom: SPACING.sm,
    },
    badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: 4 },
    word: { fontSize: 22, fontWeight: '700', color: isDark ? '#f8fafc' : '#0f172a', flex: 1 },
    posBadge: {
      backgroundColor: isDark ? '#1d4ed833' : '#eff6ff',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: RADIUS.full,
    },
    posText: { fontSize: 11, fontWeight: '600', color: '#2563eb' },
    pronunciation: { fontSize: 13, color: isDark ? '#94a3b8' : '#64748b', marginBottom: SPACING.sm, fontStyle: 'italic' },
    definition: { fontSize: 15, color: isDark ? '#cbd5e1' : '#334155', lineHeight: 22, marginBottom: SPACING.sm },
    section: { marginTop: SPACING.sm },
    sectionLabel: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      color: isDark ? '#64748b' : '#94a3b8',
      marginBottom: 6,
    },
    example: { fontSize: 13, color: isDark ? '#94a3b8' : '#64748b', lineHeight: 19, marginBottom: 3, fontStyle: 'italic' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    synChip: {
      backgroundColor: isDark ? '#064e3b33' : '#dcfce7',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: RADIUS.full,
    },
    synChipText: { fontSize: 12, fontWeight: '500', color: isDark ? '#86efac' : '#16a34a' },
  });
}
