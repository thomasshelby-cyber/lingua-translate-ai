import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'teal';
}

export default function StatsCard({ title, value, icon: Icon, trend, trendUp, color = 'blue' }: StatsCardProps) {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50/80 dark:bg-blue-950/30',
      icon: 'text-blue-600 dark:text-blue-400',
      accent: 'bg-blue-500',
    },
    green: {
      bg: 'bg-emerald-50/80 dark:bg-emerald-950/30',
      icon: 'text-emerald-600 dark:text-emerald-400',
      accent: 'bg-emerald-500',
    },
    orange: {
      bg: 'bg-orange-50/80 dark:bg-orange-950/30',
      icon: 'text-orange-600 dark:text-orange-400',
      accent: 'bg-orange-500',
    },
    purple: {
      bg: 'bg-violet-50/80 dark:bg-violet-950/30',
      icon: 'text-violet-600 dark:text-violet-400',
      accent: 'bg-violet-500',
    },
    teal: {
      bg: 'bg-teal-50/80 dark:bg-teal-950/30',
      icon: 'text-teal-600 dark:text-teal-400',
      accent: 'bg-teal-500',
    },
  };

  const c = colorMap[color];

  return (
    <div className="glass-card p-5 card-hover group relative overflow-hidden">
      <div className={cn('absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.06] -translate-y-1/2 translate-x-1/3', c.accent)} />
      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-surface-100 mt-1.5 tracking-tight">{value}</p>
          {trend && (
            <span className={cn(
              'inline-flex items-center gap-1 text-xs font-semibold mt-2 px-2 py-0.5 rounded-full',
              trendUp
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
            )}>
              {trend}
            </span>
          )}
        </div>
        <div className={cn('p-2.5 rounded-xl flex-shrink-0 ml-3 transition-transform duration-300 group-hover:scale-110', c.bg)}>
          <Icon className={cn('w-5 h-5', c.icon)} strokeWidth={2} />
        </div>
      </div>
    </div>
  );
}
