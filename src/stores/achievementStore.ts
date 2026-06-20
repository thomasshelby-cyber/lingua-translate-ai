import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { Achievement, UserAchievement, LeaderboardEntry, LearningStreak } from '../types';

interface AchievementState {
  achievements: Achievement[];
  userAchievements: UserAchievement[];
  leaderboard: LeaderboardEntry[];
  streak: LearningStreak | null;
  totalPoints: number;
  loading: boolean;
  loadAchievements: () => Promise<void>;
  loadUserAchievements: () => Promise<void>;
  loadLeaderboard: (period: string) => Promise<void>;
  loadStreak: () => Promise<void>;
  checkAndAward: (criteriaType: string, value: number) => Promise<void>;
  updateActivity: () => Promise<void>;
}

export const useAchievementStore = create<AchievementState>((set, get) => ({
  achievements: [],
  userAchievements: [],
  leaderboard: [],
  streak: null,
  totalPoints: 0,
  loading: false,

  loadAchievements: async () => {
    const { data } = await supabase.from('achievements').select('*').order('points', { ascending: true });
    if (data) set({ achievements: data as Achievement[] });
  },

  loadUserAchievements: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from('user_achievements')
      .select('*, achievements(*)')
      .eq('user_id', session.user.id)
      .order('earned_at', { ascending: false });
    if (data) {
      const ua = data as UserAchievement[];
      const points = ua.reduce((sum, a) => sum + (a.achievements?.points || 0), 0);
      set({ userAchievements: ua, totalPoints: points });
    }
  },

  loadLeaderboard: async (period) => {
    const today = new Date();
    let startDate: string;
    if (period === 'weekly') {
      const d = new Date(today);
      d.setDate(d.getDate() - d.getDay());
      startDate = d.toISOString().split('T')[0];
    } else if (period === 'monthly') {
      startDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
    } else {
      startDate = '2020-01-01';
    }

    const { data } = await supabase
      .from('leaderboard')
      .select('*, profiles(full_name, email)')
      .eq('period', period)
      .eq('period_start', startDate)
      .order('points', { ascending: false })
      .limit(50);
    if (data) set({ leaderboard: data as unknown as LeaderboardEntry[] });
  },

  loadStreak: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from('learning_streaks')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle();
    if (data) {
      set({ streak: data as LearningStreak });
    } else {
      const { data: newStreak } = await supabase
        .from('learning_streaks')
        .insert({ user_id: session.user.id })
        .select()
        .single();
      if (newStreak) set({ streak: newStreak as LearningStreak });
    }
  },

  checkAndAward: async (criteriaType, value) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const { data: allAchievements } = await supabase
      .from('achievements')
      .select('*')
      .eq('criteria_type', criteriaType)
      .lte('criteria_value', value);

    if (!allAchievements) return;

    const { data: existing } = await supabase
      .from('user_achievements')
      .select('achievement_id')
      .eq('user_id', session.user.id);

    const existingIds = new Set(existing?.map(e => e.achievement_id) || []);
    const toAward = (allAchievements as Achievement[]).filter(a => !existingIds.has(a.id));

    for (const achievement of toAward) {
      await supabase.from('user_achievements').insert({
        user_id: session.user.id,
        achievement_id: achievement.id,
      });
    }

    if (toAward.length > 0) {
      get().loadUserAchievements();
    }
  },

  updateActivity: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const today = new Date().toISOString().split('T')[0];
    const { data: streak } = await supabase
      .from('learning_streaks')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (streak) {
      const lastDate = streak.last_activity_date;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastDate === today) {
        return;
      } else if (lastDate === yesterdayStr) {
        await supabase.from('learning_streaks').update({
          current_streak: (streak.current_streak || 0) + 1,
          longest_streak: Math.max((streak.longest_streak || 0), (streak.current_streak || 0) + 1),
          last_activity_date: today,
          total_days_active: (streak.total_days_active || 0) + 1,
        }).eq('user_id', session.user.id);
      } else {
        await supabase.from('learning_streaks').update({
          current_streak: 1,
          last_activity_date: today,
          total_days_active: (streak.total_days_active || 0) + 1,
        }).eq('user_id', session.user.id);
      }
    }

    get().loadStreak();
    get().checkAndAward('streak', get().streak?.current_streak || 1);
  },
}));
