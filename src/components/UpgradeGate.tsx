import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';

interface UpgradeGateProps {
  feature: string;
  children: React.ReactNode;
  title?: string;
  description?: string;
}

export default function UpgradeGate({ feature, children, title, description }: UpgradeGateProps) {
  const { canAccess, isLoading } = useAuthStore();

  if (isLoading) return <>{children}</>;
  if (canAccess(feature)) return <>{children}</>;

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="glass-card p-8 sm:p-10 max-w-md w-full text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500" />
        <div className="absolute top-1/4 left-[10%] w-48 h-48 bg-primary-400/8 rounded-full blur-[80px] pointer-events-none" />

        <div className="relative">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-900/30 dark:to-primary-950/20 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-primary-200/50 dark:border-primary-800/30">
            <Lock className="w-7 h-7 text-primary-600 dark:text-primary-400" strokeWidth={1.8} />
          </div>

          <h2 className="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">
            {title || 'Premium Feature'}
          </h2>
          <p className="text-surface-500 dark:text-surface-400 text-sm leading-relaxed mb-6">
            {description || 'Sign up for a free account to unlock this feature and get full access to AI-powered learning tools.'}
          </p>

          <div className="space-y-3">
            <Link to="/register" className="w-full btn-primary py-3 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4" strokeWidth={2} />
              Sign Up for Free
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
            <Link to="/login" className="w-full btn-secondary py-2.5 flex items-center justify-center gap-2 text-sm">
              Already have an account? Sign In
            </Link>
          </div>

          <div className="mt-6 pt-5 border-t border-surface-200/50 dark:border-surface-700/30">
            <p className="text-[11px] text-surface-400 uppercase tracking-wider font-semibold mb-2">What you get with a free account</p>
            <div className="grid grid-cols-2 gap-2 text-xs text-surface-600 dark:text-surface-400">
              {['Full AI Assistant', 'Save Vocabulary', 'Telegram Sync', 'Learning Dashboard'].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-primary-500" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
