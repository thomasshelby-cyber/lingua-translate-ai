import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
  useColorScheme, Alert,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { COLORS, RADIUS, SPACING } from '../theme';

interface Props {
  onSwitchToRegister: () => void;
}

export default function LoginScreen({ onSwitchToRegister }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { signIn, loading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const s = styles(isDark);

  const handleLogin = async () => {
    if (!email.trim() || !password) { setError('Please fill in all fields.'); return; }
    setError('');
    const err = await signIn(email.trim().toLowerCase(), password);
    if (err) setError(err);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        {/* Logo area */}
        <View style={s.logoArea}>
          <View style={s.logoCircle}>
            <Text style={s.logoText}>L</Text>
          </View>
          <Text style={s.appName}>Lingua Translate AI</Text>
          <Text style={s.appTagline}>Your AI language companion</Text>
        </View>

        {/* Card */}
        <View style={s.card}>
          <Text style={s.title}>Welcome back</Text>
          <Text style={s.subtitle}>Sign in to continue learning</Text>

          {error !== '' && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <View style={s.fieldGroup}>
            <Text style={s.label}>Email</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          <View style={s.fieldGroup}>
            <Text style={s.label}>Password</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
                secureTextEntry
              />
            </View>
          </View>

          <TouchableOpacity style={s.btnPrimary} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.btnPrimaryText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <View style={s.switchRow}>
            <Text style={s.switchText}>Don't have an account? </Text>
            <TouchableOpacity onPress={onSwitchToRegister}>
              <Text style={s.switchLink}>Create one</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    scroll: { flexGrow: 1, justifyContent: 'center', padding: SPACING.xl },
    logoArea: { alignItems: 'center', marginBottom: SPACING.xxxl },
    logoCircle: {
      width: 72, height: 72, borderRadius: 22,
      backgroundColor: COLORS.primary,
      alignItems: 'center', justifyContent: 'center',
      marginBottom: SPACING.md,
    },
    logoText: { color: '#fff', fontSize: 32, fontWeight: '800' },
    appName: { fontSize: 22, fontWeight: '700', color: text, marginBottom: 4 },
    appTagline: { fontSize: 14, color: textSub },
    card: {
      backgroundColor: surface, borderRadius: RADIUS.xxl,
      padding: SPACING.xl, borderWidth: 1, borderColor: border,
    },
    title: { fontSize: 22, fontWeight: '700', color: text, marginBottom: 4 },
    subtitle: { fontSize: 14, color: textSub, marginBottom: SPACING.xl },
    errorBox: {
      backgroundColor: isDark ? '#450a0a' : '#fee2e2',
      borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md,
    },
    errorText: { color: isDark ? '#fca5a5' : '#dc2626', fontSize: 13 },
    fieldGroup: { marginBottom: SPACING.lg },
    label: { fontSize: 12, fontWeight: '600', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
    inputRow: {
      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
      borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: border,
      paddingHorizontal: SPACING.md,
    },
    input: { fontSize: 15, color: text, paddingVertical: 14 },
    btnPrimary: {
      backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
      paddingVertical: 15, alignItems: 'center', marginTop: SPACING.sm,
    },
    btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
    switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl },
    switchText: { fontSize: 14, color: textSub },
    switchLink: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  });
}
