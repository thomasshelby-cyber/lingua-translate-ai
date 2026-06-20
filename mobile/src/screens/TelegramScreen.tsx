import React, { useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, useColorScheme, Linking, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { COLORS, RADIUS, SPACING } from '../theme';

const BOT_USERNAME = process.env.EXPO_PUBLIC_TELEGRAM_BOT_USERNAME || 'LinguaBotAI_bot';

export default function TelegramScreen() {
  const isDark = useColorScheme() === 'dark';
  const { user } = useAuthStore();
  const [telegramUser, setTelegramUser] = useState<{ is_connected: boolean; telegram_username: string | null; connection_code?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const s = styles(isDark);

  const loadTelegramStatus = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from('telegram_users').select('*').eq('user_id', user.id).maybeSingle();
    setTelegramUser(data);
    if (data?.connection_code) setCode(data.connection_code);
  }, [user]);

  useFocusEffect(useCallback(() => { loadTelegramStatus(); }, [loadTelegramStatus]));

  const generateCode = async () => {
    if (!user) return;
    setLoading(true);
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    await supabase.from('telegram_users').upsert({
      user_id: user.id,
      connection_code: newCode,
      is_connected: false,
    });
    setCode(newCode);
    setLoading(false);
  };

  const openTelegram = () => {
    const url = `https://t.me/${BOT_USERNAME}`;
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open Telegram.'));
  };

  const openTelegramDirect = () => {
    // Try tg:// deep link first, fall back to https
    Linking.canOpenURL(`tg://resolve?domain=${BOT_USERNAME}`).then(supported => {
      if (supported) {
        Linking.openURL(`tg://resolve?domain=${BOT_USERNAME}`);
      } else {
        openTelegram();
      }
    });
  };

  const STEPS = [
    { num: '1', text: `Open @${BOT_USERNAME} on Telegram`, action: openTelegramDirect, actionLabel: 'Open Bot' },
    { num: '2', text: 'Send the bot the command /connect followed by your code', action: null, actionLabel: null },
    { num: '3', text: 'The bot will confirm your account is linked', action: null, actionLabel: null },
  ];

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={s.header}>
          <View style={s.iconWrap}>
            <Text style={s.icon}>✈️</Text>
          </View>
          <Text style={s.title}>Telegram Bot</Text>
          <Text style={s.subtitle}>Connect your account to use Lingua AI directly inside Telegram</Text>
        </View>

        {/* Status card */}
        {telegramUser?.is_connected ? (
          <View style={[s.card, s.connectedCard]}>
            <View style={s.connectedRow}>
              <View style={[s.statusDot, { backgroundColor: COLORS.success }]} />
              <Text style={s.connectedTitle}>Bot Connected</Text>
            </View>
            {telegramUser.telegram_username && (
              <Text style={s.connectedUser}>@{telegramUser.telegram_username}</Text>
            )}
            <Text style={s.connectedHint}>You can now use /define, /translate, and /quiz in Telegram!</Text>
            <TouchableOpacity style={s.openBtn} onPress={openTelegramDirect} activeOpacity={0.85}>
              <Text style={s.openBtnText}>Open in Telegram</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.card}>
            <Text style={s.cardTitle}>Connect Your Bot</Text>
            <Text style={s.cardSub}>Follow these steps to link your account</Text>

            {/* Steps */}
            {STEPS.map((step) => (
              <View key={step.num} style={s.step}>
                <View style={s.stepNum}>
                  <Text style={s.stepNumText}>{step.num}</Text>
                </View>
                <View style={s.stepContent}>
                  <Text style={s.stepText}>{step.text}</Text>
                  {step.action && (
                    <TouchableOpacity style={s.stepBtn} onPress={step.action}>
                      <Text style={s.stepBtnText}>{step.actionLabel}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}

            {/* Code display */}
            <View style={s.codeSection}>
              <Text style={s.codeSectionLabel}>Your Connection Code</Text>
              {code ? (
                <View style={s.codeBox}>
                  <Text style={s.codeText}>{code}</Text>
                  <Text style={s.codeHint}>Send /connect {code} to the bot</Text>
                </View>
              ) : (
                <TouchableOpacity style={s.genBtn} onPress={generateCode} disabled={loading} activeOpacity={0.85}>
                  <Text style={s.genBtnText}>{loading ? 'Generating…' : 'Generate Connection Code'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Feature cards */}
        <Text style={s.featuresTitle}>Bot Commands</Text>
        {[
          { cmd: '/define [word]', desc: 'Get word definition and examples' },
          { cmd: '/translate [text]', desc: 'Translate and analyze any phrase' },
          { cmd: '/quiz', desc: 'Start a vocabulary quiz' },
          { cmd: '/word', desc: 'Get the word of the day' },
        ].map((f) => (
          <View key={f.cmd} style={s.featureCard}>
            <Text style={s.featureCmd}>{f.cmd}</Text>
            <Text style={s.featureDesc}>{f.desc}</Text>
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
    header: { alignItems: 'center', marginBottom: SPACING.xl },
    iconWrap: { width: 72, height: 72, borderRadius: 22, backgroundColor: '#0088cc', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
    icon: { fontSize: 32 },
    title: { fontSize: 24, fontWeight: '700', color: text, marginBottom: 6 },
    subtitle: { fontSize: 14, color: textSub, textAlign: 'center', lineHeight: 20 },
    card: { backgroundColor: surface, borderRadius: RADIUS.xl, padding: SPACING.xl, borderWidth: 1, borderColor: border, marginBottom: SPACING.xl },
    connectedCard: { borderColor: isDark ? '#166534' : '#bbf7d0', backgroundColor: isDark ? '#052e1620' : '#f0fdf4' },
    connectedRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    connectedTitle: { fontSize: 18, fontWeight: '700', color: isDark ? '#86efac' : '#16a34a' },
    connectedUser: { fontSize: 15, color: textSub, marginBottom: SPACING.sm },
    connectedHint: { fontSize: 13, color: textSub, lineHeight: 19, marginBottom: SPACING.lg },
    openBtn: { backgroundColor: '#0088cc', borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
    openBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    cardTitle: { fontSize: 18, fontWeight: '700', color: text, marginBottom: 4 },
    cardSub: { fontSize: 13, color: textSub, marginBottom: SPACING.xl },
    step: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.lg },
    stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 },
    stepNumText: { color: '#fff', fontSize: 13, fontWeight: '700' },
    stepContent: { flex: 1 },
    stepText: { fontSize: 14, color: text, lineHeight: 21, marginBottom: 6 },
    stepBtn: { backgroundColor: '#0088cc', borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 6, alignSelf: 'flex-start' },
    stepBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
    codeSection: { marginTop: SPACING.md },
    codeSectionLabel: { fontSize: 12, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
    codeBox: { backgroundColor: isDark ? '#0f172a' : '#f8fafc', borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 2, borderColor: COLORS.primary, borderStyle: 'dashed', alignItems: 'center' },
    codeText: { fontSize: 28, fontWeight: '800', color: COLORS.primary, letterSpacing: 6, marginBottom: 6 },
    codeHint: { fontSize: 12, color: textSub },
    genBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 12, alignItems: 'center' },
    genBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    featuresTitle: { fontSize: 13, fontWeight: '700', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: SPACING.sm },
    featureCard: { backgroundColor: surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: border, marginBottom: SPACING.sm },
    featureCmd: { fontSize: 14, fontWeight: '700', color: COLORS.primary, marginBottom: 3 },
    featureDesc: { fontSize: 13, color: textSub },
  });
}
