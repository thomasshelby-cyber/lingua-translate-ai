import { useState, useEffect } from 'react';
import { useAchievementStore } from '../stores/achievementStore';
import { Trophy, Crown, Medal, Award, TrendingUp, Users } from 'lucide-react';
import { cn } from '../lib/utils';

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('weekly');
  const { leaderboard, loadLeaderboard } = useAchievementStore();

  useEffect(() => {
    loadLeaderboard(period);
  }, [period]);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-amber-400" strokeWidth={2} />;
    if (rank === 2) return <Medal className="w-5 h-5 text-surface-400" strokeWidth={2} />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" strokeWidth={2} />;
    return <span className="w-5 h-5 flex items-center justify-center text-xs font-bold text-surface-400">{rank}</span>;
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return 'bg-amber-50/60 dark:bg-amber-950/15 border-amber-200/50 dark:border-amber-800/30';
    if (rank === 2) return 'bg-surface-50/60 dark:bg-surface-800/30 border-surface-200/40 dark:border-surface-700/30';
    if (rank === 3) return 'bg-orange-50/60 dark:bg-orange-950/15 border-orange-200/50 dark:border-orange-800/30';
    return 'border-surface-200/30 dark:border-surface-700/20';
  };

  return (
    <div className="page-container max-w-3xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Leaderboard</span>
        </h1>
        <p className="section-subtitle">See how you rank against other learners</p>
      </div>

      {/* Period Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-surface-100/60 dark:bg-surface-800/40 p-1 rounded-xl w-fit">
        {(['weekly', 'monthly', 'all_time'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 capitalize',
              period === p
                ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-100 shadow-sm'
                : 'text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300'
            )}
          >
            {p.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {leaderboard.slice(0, 3).length > 0 && (
        <div className="flex items-end justify-center gap-3 mb-8">
          {leaderboard.slice(0, 3).map((entry, i) => {
            const positions = [2, 1, 3];
            const actualEntry = leaderboard.find(e => e.rank === positions[i]) || entry;
            if (!actualEntry) return null;
            return (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                  {(actualEntry.profiles?.full_name || actualEntry.profiles?.email || '?')[0].toUpperCase()}
                </div>
                <div className={cn(
                  'w-20 rounded-t-xl flex items-center justify-center text-white font-bold text-lg',
                  i === 1 ? 'bg-amber-400 h-32' : i === 0 ? 'bg-surface-300 dark:bg-surface-600 h-24' : 'bg-amber-600 h-20'
                )}>
                  {positions[i]}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List */}
      <div className="space-y-2">
        {leaderboard.map((entry) => (
          <div
            key={entry.id}
            className={cn(
              'glass-card p-4 flex items-center gap-4 transition-all duration-200',
              getRankStyle(entry.rank)
            )}
          >
            <div className="flex-shrink-0 w-8 flex justify-center">
              {getRankIcon(entry.rank)}
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {(entry.profiles?.full_name || entry.profiles?.email || '?')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-surface-900 dark:text-surface-100 text-sm truncate">
                {entry.profiles?.full_name || entry.profiles?.email || 'Anonymous'}
              </p>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[10px] text-surface-500 flex items-center gap-1">
                  <Trophy className="w-3 h-3" strokeWidth={2} /> {entry.quizzes_completed}
                </span>
                <span className="text-[10px] text-surface-500 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" strokeWidth={2} /> {entry.words_learned}
                </span>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-lg font-bold gradient-text">{entry.points}</div>
              <div className="text-[10px] text-surface-400 font-medium">points</div>
            </div>
          </div>
        ))}

        {leaderboard.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">No rankings yet</h3>
            <p className="text-surface-500 dark:text-surface-400 text-sm">Be the first to earn points and top the leaderboard!</p>
          </div>
        )}
      </div>
    </div>
  );
}
