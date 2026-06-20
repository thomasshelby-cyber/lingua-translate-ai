import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  isTyping?: boolean;
}

export default function ChatBubble({ role, content, isTyping }: Props) {
  const isDark = useColorScheme() === 'dark';
  const isUser = role === 'user';

  return (
    <View style={[styles.wrapper, isUser ? styles.wrapperUser : styles.wrapperBot]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>L</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser
            ? styles.bubbleUser
            : [styles.bubbleBot, { backgroundColor: isDark ? '#1e293b' : '#f1f5f9', borderColor: isDark ? '#334155' : '#e2e8f0' }],
        ]}
      >
        {isTyping ? (
          <View style={styles.typingRow}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[styles.dot, { opacity: 0.4 + i * 0.2 }]} />
            ))}
          </View>
        ) : (
          <Text
            style={[
              styles.text,
              isUser
                ? styles.textUser
                : { color: isDark ? '#f8fafc' : '#0f172a' },
            ]}
          >
            {content}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  wrapperUser: { justifyContent: 'flex-end' },
  wrapperBot: { justifyContent: 'flex-start' },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  avatarText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  bubble: {
    maxWidth: '78%',
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  bubbleUser: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    borderWidth: 1,
    borderBottomLeftRadius: 4,
  },

  text: { fontSize: 15, lineHeight: 22 },
  textUser: { color: '#fff' },

  typingRow: { flexDirection: 'row', gap: 4, alignItems: 'center', paddingVertical: 2 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textSecondary,
  },
});
