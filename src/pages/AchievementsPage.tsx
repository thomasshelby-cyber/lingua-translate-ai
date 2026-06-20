import { useEffect } from 'react';
import { useAchievementStore } from '../stores/achievementStore';
import { Award, Lock, CheckCircle2, Flame, Trophy, Star } from 'lucide-react';
import { cn } from '../lib/utils';

const iconMap: Record<string, React.ElementType> = {
  search: Star,
  heart: Flame,
  trophy: Trophy,
  star: Star,
  bot: Award,
  flame: Flame,
  send: Trophy,
  layers: Award,
  'check-circle': CheckCircle2,
  languages: Award,
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  blue: { bg: 'bg-blue-50/80 dark:bg-blue-950/30', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200/50 dark:border-blue-800/40' },
  red: { bg: 'bg-rose-50/80 dark:bg-rose-950/30', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-200/50 dark:border-rose-800/40' },
  orange: { bg: 'bg-orange-50/80 dark:bg-orange-950/30', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200/50 dark:border-orange-800/40' },
  yellow: { bg: 'bg-amber-50/80 dark:bg-amber-950/30', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200/50 dark:border-amber-800/40' },
  purple: { bg: 'bg-violet-50/80 dark:bg-violet-950/30', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-200/50 dark:border-violet-800/40' },
  green: { bg: 'bg-emerald-50/80 dark:bg-emerald-950/30', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/50 dark:border-emerald-800/40' },
  teal: { bg: 'bg-teal-50/80 dark:bg-teal-950/30', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-200/50 dark:border-teal-800/40' },
  indigo: { bg: 'bg-indigo-50/80 dark:bg-indigo-950/30', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-200/50 dark:border-indigo-800/40' },
};

export default function AchievementsPage() {
  const { achievements, userAchievements, totalPoints, loadAchievements, loadUserAchievements } = useAchievementStore();

  useEffect(() => {
    loadAchievements();
    loadUserAchievements();
  }, []);

  const earnedIds = new Set(userAchievements.map(ua => ua.achievement_id));

  return (
    <div className="page-container max-w-5xl">
      <div className="mb-8">
        <h1 className="section-title mb-2">
          <span className="gradient-text">Achievements</span>
        </h1>
        <p className="section-subtitle">Earn badges and points as you learn</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-5 text-center card-hover">
          <div className="text-3xl font-bold gradient-text mb-1">{userAchievements.length}</div>
          <div className="text-xs text-surface-500 font-medium uppercase tracking-wider">Badges Earned</div>
        </div>
        <div className="glass-card p-5 text-center card-hover">
          <div className="text-3xl font-bold gradient-text mb-1">{totalPoints}</div>
          <div className="text-xs text-surface-500 font-medium uppercase tracking-wider">Total Points</div>
        </div>
        <div className="glass-card p-5 text-center card-hover">
          <div className="text-3xl font-bold gradient-text mb-1">{achievements.length - userAchievements.length}</div>
          <div className="text-xs text-surface-500 font-medium uppercase tracking-wider">Remaining</div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {achievements.map((achievement) => {
          const earned = earnedIds.has(achievement.id);
          const color = colorMap[achievement.color] || colorMap.blue;
          const Icon = iconMap[achievement.icon] || Trophy;

          return (
            <div
              key={achievement.id}
              className={cn(
                'glass-card p-5 transition-all duration-300',
                earned ? 'opacity-100' : 'opacity-50 grayscale'
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', color.bg, color.border, 'border')}>
                  {earned ? (
                    <Icon className={cn('w-6 h-6', color.text)} strokeWidth={2} />
                  ) : (
                    <Lock className="w-5 h-5 text-surface-400" strokeWidth={2} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">{achievement.name}</h3>
                    {earned && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" strokeWidth={2.2} />
                    )}
                  </div>
                  <p className="text-xs text-surface-500 dark:text-surface-400 mt-1 leading-relaxed">{achievement.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={cn('badge', color.bg, color.text, color.border, 'border text-[10px]')}>+{achievement.points} pts</span>
                    <span className="text-[10px] text-surface-400 font-medium">{achievement.criteria_type}: {achievement.criteria_value}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
