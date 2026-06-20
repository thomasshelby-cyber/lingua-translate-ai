import { create } from 'zustand';
import { supabase } from '../lib/supabase';

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: string;
  username?: string | null;
}

export type UserType = 'guest' | 'registered';

interface GuestUser {
  guestId: string;
  createdAt: string;
  region: string;
}

interface AuthState {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  guestUser: GuestUser | null;
  userType: UserType;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isRegistered: boolean;
  displayName: string;
  setUser: (user: { id: string; email: string } | null) => void;
  setProfile: (profile: Profile | null) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, username: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  continueAsGuest: () => void;
  updateProfile: (data: { full_name?: string; avatar_url?: string; username?: string }) => Promise<{ error: string | null }>;
  changePassword: (newPassword: string) => Promise<{ error: string | null }>;
  loadSession: () => Promise<void>;
  canAccess: (feature: string) => boolean;
}

function generateGuestId(): string {
  return 'guest_' + Math.random().toString(36).substring(2, 8) + Math.floor(Math.random() * 900 + 100);
}

function detectRegion(): string {
  const lang = navigator.language || '';
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';

  if (lang.startsWith('zh') || tz.includes('Shanghai') || tz.includes('Beijing')) return 'CN';
  if (lang.startsWith('tr') || tz.includes('Istanbul')) return 'TR';
  if (lang.startsWith('ru') || tz.includes('Moscow')) return 'RU';
  if (lang.startsWith('tk') || tz.includes('Ashgabat')) return 'TM';
  if (lang.startsWith('ar')) return 'AR';
  if (tz.includes('America')) return 'US';
  if (tz.includes('Europe')) return 'EU';
  return 'GLOBAL';
}

function loadGuestUser(): GuestUser | null {
  try {
    const stored = localStorage.getItem('lingua_guest_user');
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

function saveGuestUser(guest: GuestUser): void {
  localStorage.setItem('lingua_guest_user', JSON.stringify(guest));
}

const GUEST_ALLOWED_FEATURES = new Set([
  'dictionary',
  'basic_translation',
  'landing',
  'writing_tools',
]);

const REGISTERED_FEATURES = new Set([
  'ai_assistant',
  'telegram',
  'vocabulary_save',
  'history_save',
  'flashcards',
  'quiz',
  'dashboard',
  'achievements',
  'leaderboard',
  'word_generator',
  'support',
]);

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  guestUser: loadGuestUser(),
  userType: loadGuestUser() ? 'guest' : 'guest',
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,
  isRegistered: false,
  displayName: loadGuestUser()?.guestId || 'Guest',

  setUser: (user) => set({
    user,
    isAuthenticated: !!user,
    isRegistered: !!user,
    userType: user ? 'registered' : 'guest',
  }),
  setProfile: (profile) => set({
    profile,
    isAdmin: profile?.role === 'admin',
    displayName: profile?.username || profile?.full_name || profile?.email || 'User',
  }),

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      set({
        user: { id: data.user.id, email: data.user.email! },
        isAuthenticated: true,
        isRegistered: true,
        userType: 'registered',
      });
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
      if (profileData) {
        set({
          profile: profileData as Profile,
          isAdmin: profileData.role === 'admin',
          displayName: profileData.username || profileData.full_name || data.user.email!,
        });
      }
    }
    return { error: null };
  },

  signUp: async (email, password, fullName, username) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      const region = get().guestUser?.region || detectRegion();
      await supabase.from('profiles').insert({
        id: data.user.id,
        email: data.user.email!,
        full_name: fullName,
        username,
        region,
      });
      set({
        user: { id: data.user.id, email: data.user.email! },
        isAuthenticated: true,
        isRegistered: true,
        userType: 'registered',
        displayName: username || fullName,
      });
      localStorage.removeItem('lingua_guest_user');
    }
    return { error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    const guest = loadGuestUser();
    set({
      user: null,
      profile: null,
      isAuthenticated: false,
      isAdmin: false,
      isRegistered: false,
      userType: 'guest',
      guestUser: guest,
      displayName: guest?.guestId || 'Guest',
    });
  },

  continueAsGuest: () => {
    let guest = loadGuestUser();
    if (!guest) {
      guest = {
        guestId: generateGuestId(),
        createdAt: new Date().toISOString(),
        region: detectRegion(),
      };
      saveGuestUser(guest);
    }
    set({
      guestUser: guest,
      userType: 'guest',
      isRegistered: false,
      displayName: guest.guestId,
    });
  },

  updateProfile: async (data) => {
    const { user } = get();
    if (!user) return { error: 'Not authenticated' };
    const { error } = await supabase.from('profiles').update(data).eq('id', user.id);
    if (!error) {
      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (profileData) {
        set({
          profile: profileData as Profile,
          displayName: profileData.username || profileData.full_name || user.email,
        });
      }
    }
    return { error: error?.message || null };
  },

  changePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error?.message || null };
  },

  loadSession: async () => {
    set({ isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        set({
          user: { id: session.user.id, email: session.user.email! },
          isAuthenticated: true,
          isRegistered: true,
          userType: 'registered',
        });
        try {
          const { data: profileData } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
          if (profileData) {
            set({
              profile: profileData as Profile,
              isAdmin: profileData.role === 'admin',
              displayName: profileData.username || profileData.full_name || session.user.email!,
            });
          }
        } catch (profileErr) {
          console.warn('[auth] Could not load profile:', profileErr);
        }
      } else {
        const guest = loadGuestUser();
        if (guest) {
          set({ guestUser: guest, userType: 'guest', displayName: guest.guestId });
        }
      }
    } catch (err) {
      console.warn('[auth] Could not load session:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  canAccess: (feature: string) => {
    const { isRegistered } = get();
    if (isRegistered) return true;
    return GUEST_ALLOWED_FEATURES.has(feature);
  },
}));
