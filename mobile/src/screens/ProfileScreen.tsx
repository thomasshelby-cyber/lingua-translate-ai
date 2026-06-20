import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  useColorScheme, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { getFavorites } from '../lib/api';
import { COLORS, RADIUS, SPACING } from '../theme';

interface StatItemProps { label: string; value: string | number; color: string; isDark: boolean }

function StatItem({ label, value, color, isDark }: StatItemProps) {
  return (
    <View style={[statStyle.wrap, { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderColor: isDark ? '#334155' : '#e2e8f0' }]}>
      <Text style={[statStyle.value, { color }]}>{value}</Text>
      <Text style={[statStyle.label, { color: isDark ? '#64748b' : '#94a3b8' }]}>{label}</Text>
    </View>
  );
}

const statStyle = StyleSheet.create({
  wrap: { flex: 1, borderRadius: 16, padding: 16, borderWidth: 1, alignItems: 'center' },
  value: { fontSize: 24, fontWeight: '800', marginBottom: 2 },
  label: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 },
});

export default function ProfileScreen() {
  const isDark = useColorScheme() === 'dark';
  const { user, profile, signOut, loadProfile } = useAuthStore();
  const [favorites, setFavorites] = useState<{ words?: { word: string; definition: string } }[]>([]);
  const [favLoading, setFavLoading] = useState(false);
  const s = styles(isDark);

  const load = useCallback(async () => {
    if (!user) return;
    loadProfile();
    setFavLoading(true);
    const data = await getFavorites(user.id);
    setFavorites(data);
    setFavLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Learner';
  const initials = displayName.split(' ').slice(0, 2).map((n: string) => n[0]).join('').toUpperCase();

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <View style={s.profileHeader}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <Text style={s.name}>{displayName}</Text>
          <Text style={s.email}>{user?.email}</Text>
          <TouchableOpacity style={s.signOutBtn} onPress={handleSignOut}>
            <Text style={s.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <Text style={s.sectionTitle}>Learning Stats</Text>
        <View style={s.statsRow}>
          <StatItem label="Words Learned" value={profile?.total_words_learned ?? 0} color={COLORS.primary} isDark={isDark} />
          <StatItem label="Quizzes Done" value={profile?.quizzes_completed ?? 0} color={COLORS.secondary} isDark={isDark} />
          <StatItem label="Day Streak" value={profile?.current_streak ?? 0} color="#f59e0b" isDark={isDark} />
        </View>

        {/* Favorite words */}
        <View style={s.favHeader}>
          <Text style={s.sectionTitle}>Saved Words</Text>
          <Text style={s.favCount}>{favorites.length}</Text>
        </View>

        {favLoading ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginVertical: SPACING.xl }} />
        ) : favorites.length === 0 ? (
          <View style={s.emptyFav}>
            <Text style={s.emptyFavIcon}>⭐</Text>
            <Text style={s.emptyFavText}>No saved words yet.</Text>
            <Text style={s.emptyFavSub}>Favorite words from the Dictionary to see them here.</Text>
          </View>
        ) : (
          favorites.slice(0, 10).map((fav, i) => (
            <View key={i} style={s.favCard}>
              <Text style={s.favWord}>{fav.words?.word ?? '—'}</Text>
              <Text style={s.favDef} numberOfLines={2}>{fav.words?.definition ?? ''}</Text>
            </View>
          ))
        )}

        {/* Settings section */}
        <Text style={[s.sectionTitle, { marginTop: SPACING.xl }]}>Account</Text>
        {[
          { label: 'Email', value: user?.email ?? '' },
          { label: 'Member since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString() : '' },
        ].map(item => (
          <View key={item.label} style={s.settingRow}>
            <Text style={s.settingLabel}>{item.label}</Text>
            <Text style={s.settingValue}>{item.value}</Text>
          </View>
        ))}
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
    profileHeader: { alignItems: 'center', marginBottom: SPACING.xl, paddingBottom: SPACING.xl, borderBottomWidth: 1, borderBottomColor: border },
    avatar: { width: 80, height: 80, borderRadius: 24, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
    avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
    name: { fontSize: 22, fontWeight: '700', color: text, marginBottom: 4 },
    email: { fontSize: 14, color: textSub, marginBottom: SPACING.lg },
    signOutBtn: {
      paddingHorizontal: SPACING.xl, paddingVertical: 10,
      borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: '#ef4444',
    },
    signOutText: { color: '#ef4444', fontWeight: '600', fontSize: 14 },
    sectionTitle: { fontSize: 12, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
    statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xl },
    favHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
    favCount: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
    emptyFav: { alignItems: 'center', paddingVertical: SPACING.xxl },
    emptyFavIcon: { fontSize: 32, marginBottom: SPACING.sm },
    emptyFavText: { fontSize: 16, fontWeight: '600', color: text, marginBottom: 4 },
    emptyFavSub: { fontSize: 13, color: textSub, textAlign: 'center' },
    favCard: {
      backgroundColor: surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: border,
      padding: SPACING.md, marginBottom: SPACING.sm,
    },
    favWord: { fontSize: 16, fontWeight: '700', color: text, marginBottom: 3 },
    favDef: { fontSize: 13, color: textSub, lineHeight: 18 },
    settingRow: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      backgroundColor: surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: border,
      padding: SPACING.md, marginBottom: SPACING.sm,
    },
    settingLabel: { fontSize: 14, fontWeight: '600', color: text },
    settingValue: { fontSize: 13, color: textSub, maxWidth: '60%', textAlign: 'right' },
  });
}
