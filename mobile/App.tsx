import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, useColorScheme, TouchableOpacity,
  Platform,
} from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';

import { useAuthStore } from './src/store/authStore';
import HomeScreen from './src/screens/HomeScreen';
import AIChatScreen from './src/screens/AIChatScreen';
import DictionaryScreen from './src/screens/DictionaryScreen';
import TelegramScreen from './src/screens/TelegramScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { COLORS } from './src/theme';

SplashScreen.preventAutoHideAsync();

// ─── Types ─────────────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Main: undefined;
  Auth: undefined;
};

export type TabParamList = {
  Home: undefined;
  Dictionary: { initialQuery?: string };
  AIChat: undefined;
  Telegram: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// ─── Tab icons (text-based, no extra icon library needed) ─────────────────────

const TAB_ICONS: Record<string, string> = {
  Home: '🏠',
  Dictionary: '📖',
  AIChat: '✨',
  Telegram: '✈️',
  Profile: '👤',
};

// ─── Custom tab bar ────────────────────────────────────────────────────────────

function CustomTabBar({ state, descriptors, navigation }: any) {
  const isDark = useColorScheme() === 'dark';
  const bg = isDark ? '#1e293b' : '#ffffff';
  const border = isDark ? '#334155' : '#f1f5f9';

  return (
    <View style={[tabStyles.bar, { backgroundColor: bg, borderTopColor: border }]}>
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const label = route.name === 'AIChat' ? 'AI Chat' : route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={tabStyles.tab}
            activeOpacity={0.7}
          >
            <View style={[tabStyles.iconWrap, isFocused && { backgroundColor: isDark ? '#0c4a6e33' : '#e0f2fe' }]}>
              <Text style={tabStyles.icon}>{TAB_ICONS[route.name]}</Text>
              {isFocused && route.name === 'AIChat' && (
                <View style={tabStyles.dot} />
              )}
            </View>
            <Text style={[tabStyles.label, { color: isFocused ? COLORS.primary : isDark ? '#475569' : '#94a3b8' }]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tab: { flex: 1, alignItems: 'center', gap: 4 },
  iconWrap: { width: 44, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20 },
  label: { fontSize: 10, fontWeight: '600' },
  dot: { position: 'absolute', top: 2, right: 6, width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
});

// ─── Tab navigator ─────────────────────────────────────────────────────────────

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Dictionary" component={DictionaryScreen} />
      <Tab.Screen name="AIChat" component={AIChatScreen} />
      <Tab.Screen name="Telegram" component={TelegramScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ─── Auth screen ───────────────────────────────────────────────────────────────

function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  return mode === 'login'
    ? <LoginScreen onSwitchToRegister={() => setMode('register')} />
    : <RegisterScreen onSwitchToLogin={() => setMode('login')} />;
}

// ─── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  const isDark = useColorScheme() === 'dark';
  const { user, initialized, loadSession } = useAuthStore();

  useEffect(() => {
    loadSession().then(() => SplashScreen.hideAsync());
  }, []);

  if (!initialized) return null;

  const navTheme = isDark
    ? { ...DarkTheme, colors: { ...DarkTheme.colors, background: '#0f172a', card: '#1e293b', border: '#334155' } }
    : { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#f8fafc', card: '#ffffff', border: '#e2e8f0' } };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              <Stack.Screen name="Main" component={MainTabs} />
            ) : (
              <Stack.Screen name="Auth" component={AuthScreen} />
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
