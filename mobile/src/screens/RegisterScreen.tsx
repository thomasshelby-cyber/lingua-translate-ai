import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { COLORS, RADIUS, SPACING } from '../theme';

interface Props {
  onSwitchToLogin: () => void;
}

export default function RegisterScreen({ onSwitchToLogin }: Props) {
  const isDark = useColorScheme() === 'dark';
  const { signUp, loading } = useAuthStore();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const s = styles(isDark);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setError('');
    const err = await signUp(email.trim().toLowerCase(), password, fullName.trim());
    if (err) setError(err);
    else setSuccess(true);
  };

  if (success) {
    return (
      <View style={[s.screen, s.center]}>
        <View style={s.successIcon}><Text style={s.successEmoji}>✓</Text></View>
        <Text style={s.title}>Account created!</Text>
        <Text style={s.subtitle}>You can now sign in with your credentials.</Text>
        <TouchableOpacity style={s.btnPrimary} onPress={onSwitchToLogin}>
          <Text style={s.btnPrimaryText}>Go to Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.screen}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.logoArea}>
          <View style={s.logoCircle}><Text style={s.logoText}>L</Text></View>
          <Text style={s.appName}>Lingua Translate AI</Text>
          <Text style={s.appTagline}>Start your language journey</Text>
        </View>

        <View style={s.card}>
          <Text style={s.title}>Create account</Text>
          <Text style={s.subtitle}>Join thousands of learners today</Text>

          {error !== '' && (
            <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>
          )}

          {[
            { label: 'Full Name', value: fullName, set: setFullName, placeholder: 'John Doe', type: undefined },
            { label: 'Email', value: email, set: setEmail, placeholder: 'you@example.com', type: 'email-address' as const },
            { label: 'Password', value: password, set: setPassword, placeholder: '••••••••', type: undefined, secure: true },
          ].map((field) => (
            <View key={field.label} style={s.fieldGroup}>
              <Text style={s.label}>{field.label}</Text>
              <View style={s.inputRow}>
                <TextInput
                  style={s.input}
                  value={field.value}
                  onChangeText={field.set}
                  placeholder={field.placeholder}
                  placeholderTextColor={isDark ? '#475569' : '#94a3b8'}
                  keyboardType={field.type}
                  autoCapitalize={field.type === 'email-address' ? 'none' : 'words'}
                  secureTextEntry={field.secure}
                  autoCorrect={false}
                />
              </View>
            </View>
          ))}

          <TouchableOpacity style={s.btnPrimary} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnPrimaryText}>Create Account</Text>}
          </TouchableOpacity>

          <View style={s.switchRow}>
            <Text style={s.switchText}>Already have an account? </Text>
            <TouchableOpacity onPress={onSwitchToLogin}>
              <Text style={s.switchLink}>Sign in</Text>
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
    center: { alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: SPACING.xl },
    logoArea: { alignItems: 'center', marginBottom: SPACING.xxxl },
    logoCircle: { width: 72, height: 72, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md },
    logoText: { color: '#fff', fontSize: 32, fontWeight: '800' },
    appName: { fontSize: 22, fontWeight: '700', color: text, marginBottom: 4 },
    appTagline: { fontSize: 14, color: textSub },
    card: { backgroundColor: surface, borderRadius: RADIUS.xxl, padding: SPACING.xl, borderWidth: 1, borderColor: border },
    title: { fontSize: 22, fontWeight: '700', color: text, marginBottom: 4 },
    subtitle: { fontSize: 14, color: textSub, marginBottom: SPACING.xl },
    errorBox: { backgroundColor: isDark ? '#450a0a' : '#fee2e2', borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
    errorText: { color: isDark ? '#fca5a5' : '#dc2626', fontSize: 13 },
    fieldGroup: { marginBottom: SPACING.lg },
    label: { fontSize: 12, fontWeight: '600', color: textSub, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
    inputRow: { backgroundColor: isDark ? '#0f172a' : '#f8fafc', borderRadius: RADIUS.lg, borderWidth: 1.5, borderColor: border, paddingHorizontal: SPACING.md },
    input: { fontSize: 15, color: text, paddingVertical: 14 },
    btnPrimary: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingVertical: 15, alignItems: 'center', marginTop: SPACING.sm },
    btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '700' },
    switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: SPACING.xl },
    switchText: { fontSize: 14, color: textSub },
    switchLink: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
    successIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
    successEmoji: { color: '#fff', fontSize: 32, fontWeight: '700' },
  });
}
