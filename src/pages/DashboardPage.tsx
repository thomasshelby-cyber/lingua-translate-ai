import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import StatsCard from '../components/StatsCard';
import { Search, Heart, Trophy, Brain, Clock, TrendingUp, BookOpen, Activity, Target } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { cn } from '../lib/utils';

interface DashboardStats {
  totalSearches: number;
  totalFavorites: number;
  totalQuizzes: number;
  avgQuizScore: number;
  recentSearches: { word: string; created_at: string }[];
  recentQuizzes: { quiz_type: string; score: number; total_questions: number; completed_at: string }[];
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalSearches: 0,
    totalFavorites: 0,
    totalQuizzes: 0,
    avgQuizScore: 0,
    recentSearches: [],
    recentQuizzes: [],
  });
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const [searchesRes, favoritesRes, quizzesRes] = await Promise.all([
      supabase.from('search_history').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('favorites').select('*').eq('user_id', user.id),
      supabase.from('quiz_results').select('*').eq('user_id', user.id).order('completed_at', { ascending: false }),
    ]);

    const searches = searchesRes.data || [];
    const favorites = favoritesRes.data || [];
    const quizzes = quizzesRes.data || [];

    const avgScore = quizzes.length > 0
      ? Math.round(quizzes.reduce((sum, q) => sum + (q.score / q.total_questions) * 100, 0) / quizzes.length)
      : 0;

    setStats({
      totalSearches: searches.length,
      totalFavorites: favorites.length,
      totalQuizzes: quizzes.length,
      avgQuizScore: avgScore,
      recentSearches: searches.slice(0, 5).map(s => ({ word: s.word, created_at: s.created_at })),
      recentQuizzes: quizzes.slice(0, 5).map(q => ({
        quiz_type: q.quiz_type,
        score: q.score,
        total_questions: q.total_questions,
        completed_at: q.completed_at,
      })),
    });
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (!user) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
          <Activity className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2">Sign in to view your dashboard</h2>
        <p className="text-surface-500 dark:text-surface-400">Track your learning progress and view statistics.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-8 h-8 border-[3px] border-primary-400 border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Dashboard</span>
        </h1>
        <p className="section-subtitle">Track your vocabulary learning journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <StatsCard
          title="Total Searches"
          value={stats.totalSearches}
          icon={Search}
          color="blue"
        />
        <StatsCard
          title="Saved Words"
          value={stats.totalFavorites}
          icon={Heart}
          color="purple"
        />
        <StatsCard
          title="Quizzes Taken"
          value={stats.totalQuizzes}
          icon={Trophy}
          color="orange"
        />
        <StatsCard
          title="Avg. Quiz Score"
          value={`${stats.avgQuizScore}%`}
          icon={Brain}
          color="green"
          trend={stats.avgQuizScore >= 70 ? 'Good' : stats.avgQuizScore >= 50 ? 'Average' : 'Keep practicing'}
          trendUp={stats.avgQuizScore >= 70}
        />
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent Searches */}
        <div className="glass-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
            </div>
            <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">Recent Searches</h3>
          </div>
          {stats.recentSearches.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-2">
                <Search className="w-5 h-5 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
              </div>
              <p className="text-sm text-surface-500 dark:text-surface-400">No searches yet</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.recentSearches.map((search, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-surface-50/80 dark:bg-surface-800/40 rounded-xl border border-surface-200/30 dark:border-surface-700/20 hover:border-surface-300/50 dark:hover:border-surface-600/40 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" strokeWidth={2} />
                    </div>
                    <span className="font-medium text-surface-900 dark:text-surface-100 text-sm truncate">{search.word}</span>
                  </div>
                  <span className="text-[10px] text-surface-400 font-medium flex-shrink-0 ml-2">{formatDate(search.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quizzes */}
        <div className="glass-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-secondary-50/80 dark:bg-secondary-950/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-secondary-600 dark:text-secondary-400" strokeWidth={2} />
            </div>
            <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">Recent Quizzes</h3>
          </div>
          {stats.recentQuizzes.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-10 h-10 rounded-xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-2">
                <Trophy className="w-5 h-5 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
              </div>
              <p className="text-sm text-surface-500 dark:text-surface-400">No quizzes taken yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentQuizzes.map((quiz, i) => {
                const percentage = Math.round((quiz.score / quiz.total_questions) * 100);
                return (
                  <div key={i} className="p-3.5 bg-surface-50/80 dark:bg-surface-800/40 rounded-xl border border-surface-200/30 dark:border-surface-700/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-surface-900 dark:text-surface-100 text-sm capitalize">
                        {quiz.quiz_type.replace('_', ' ')}
                      </span>
                      <span className={cn(
                        'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider',
                        percentage >= 80 ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400' :
                        percentage >= 60 ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400' :
                        'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400'
                      )}>
                        {percentage}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          percentage >= 80 ? 'bg-emerald-500' :
                          percentage >= 60 ? 'bg-blue-500' :
                          'bg-orange-500'
                        )}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] text-surface-500 dark:text-surface-400 font-medium">
                        {quiz.score}/{quiz.total_questions} correct
                      </span>
                      <span className="text-[10px] text-surface-400 dark:text-surface-500">
                        {formatDate(quiz.completed_at)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Learning Progress */}
      <div className="glass-card p-5 sm:p-6 mt-5">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-lg bg-accent-50/80 dark:bg-accent-950/20 flex items-center justify-center">
            <Target className="w-4 h-4 text-accent-600 dark:text-accent-400" strokeWidth={2} />
          </div>
          <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100">Learning Progress</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              value: stats.totalSearches > 0 ? Math.min(stats.totalSearches * 2, 100) : 0,
              label: 'Exploration Score',
              desc: 'Based on searches',
              icon: Search,
              color: 'text-primary-600',
            },
            {
              value: stats.totalFavorites,
              label: 'Words Saved',
              desc: 'In your vocabulary',
              icon: Heart,
              color: 'text-rose-500',
            },
            {
              value: stats.totalQuizzes > 0 ? `${stats.avgQuizScore}%` : '0%',
              label: 'Quiz Mastery',
              desc: 'Average accuracy',
              icon: Trophy,
              color: 'text-amber-500',
            },
          ].map((item, i) => (
            <div key={i} className="text-center p-4 bg-surface-50/80 dark:bg-surface-800/40 rounded-xl border border-surface-200/30 dark:border-surface-700/20">
              <div className={cn('text-3xl font-bold gradient-text mb-1.5', item.color)}>
                {item.value}
              </div>
              <div className="text-sm text-surface-600 dark:text-surface-300 font-medium">{item.label}</div>
              <div className="text-[10px] text-surface-400 dark:text-surface-500 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
