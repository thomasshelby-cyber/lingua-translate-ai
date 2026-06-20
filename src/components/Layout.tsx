import { useEffect, useState, useRef } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';
import { useLanguageStore } from '../stores/languageStore';
import {
  BookOpen, LayoutDashboard, User, LogOut, Moon, Sun,
  Menu, X, Search, Sparkles, Send, Heart, Trophy,
  Settings, ChevronDown, BarChart3, Award, Zap, Layers, Download,
  HelpCircle, UserCircle, PenLine
} from 'lucide-react';
import { cn } from '../lib/utils';
import { NavbarLogo } from './LinguaBotLogo';
import LanguageSwitcher from './LanguageSwitcher';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

const mainNav = [
  { path: '/', icon: BookOpen, tKey: 'home' as const },
  { path: '/ai-assistant', icon: Sparkles, tKey: 'ai_assistant' as const },
  { path: '/dictionary', icon: Search, tKey: 'dictionary' as const },
];

const dropdownItems = [
  { path: '/dashboard', icon: LayoutDashboard, tKey: 'dashboard' as const },
  { path: '/vocabulary', icon: Heart, tKey: 'vocabulary' as const },
  { path: '/quiz', icon: Trophy, tKey: 'quiz' as const },
  { path: '/flashcards', icon: Layers, tKey: 'flashcards' as const },
  { path: '/word-generator', icon: Zap, tKey: 'word_generator' as const },
  { path: '/achievements', icon: Award, tKey: 'achievements' as const },
  { path: '/leaderboard', icon: BarChart3, tKey: 'leaderboard' as const },
  { path: '/support', icon: HelpCircle, tKey: 'support' as const },
  { path: '/profile', icon: Settings, tKey: 'settings' as const },
];

export default function Layout() {
  const { user, signOut, loadSession, displayName, guestUser } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
  const { t } = useLanguageStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { canInstall, triggerInstall } = useInstallPrompt();

  useEffect(() => { loadSession(); }, []);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {/* ═══ Floating Glass Navbar ═══ */}
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        )}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-5 pt-3">
          <div
            className={cn(
              'liquid-glass-nav relative flex items-center justify-between h-14 sm:h-[60px] px-4 sm:px-5 rounded-2xl transition-all duration-500',
              scrolled && 'liquid-glass-nav--scrolled'
            )}
          >
            {/* Gradient shimmer overlay */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-500/[0.03] via-transparent to-secondary-500/[0.03]" />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent" />
            </div>

            {/* Left: Logo */}
            <Link to="/" className="relative flex items-center group transition-all duration-200 hover:opacity-90">
              <NavbarLogo />
            </Link>

            {/* Center: Nav links */}
            <nav className="hidden md:flex items-center gap-1 relative">
              {mainNav.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'glass-nav-item group relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    isActive(item.path)
                      ? 'glass-nav-item--active text-primary-700 dark:text-primary-300'
                      : 'text-surface-500 dark:text-surface-400 hover:text-surface-800 dark:hover:text-surface-200'
                  )}
                >
                  <item.icon
                    className={cn(
                      'w-[18px] h-[18px] transition-all duration-200 group-hover:scale-110',
                      isActive(item.path) ? 'text-primary-600 dark:text-primary-400' : ''
                    )}
                    strokeWidth={isActive(item.path) ? 2.3 : 1.8}
                  />
                  <span>{t(item.tKey)}</span>
                  {/* Active glow underline */}
                  {isActive(item.path) && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-primary-400 to-primary-600 shadow-[0_0_8px_rgba(14,165,233,0.5)]" />
                  )}
                </Link>
              ))}
            </nav>

            {/* Right: Actions */}
            <div className="relative flex items-center gap-1">
              {/* Language switcher */}
              <LanguageSwitcher />

              {/* Telegram */}
              <Link
                to="/telegram"
                className={cn(
                  'glass-icon-btn',
                  isActive('/telegram') && 'glass-icon-btn--active'
                )}
                title="Telegram"
              >
                <Send className="w-[18px] h-[18px]" strokeWidth={2} />
              </Link>

              {/* Install PWA */}
              {canInstall && (
                <button
                  onClick={triggerInstall}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary-500/90 hover:bg-primary-500 text-white transition-all duration-200 shadow-[0_2px_10px_rgba(14,165,233,0.3)] hover:shadow-[0_4px_16px_rgba(14,165,233,0.45)]"
                  title="Install app"
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={2.2} />
                  {t('install')}
                </button>
              )}
              {canInstall && (
                <button onClick={triggerInstall} className="sm:hidden glass-icon-btn" title="Install app">
                  <Download className="w-[18px] h-[18px]" strokeWidth={2} />
                </button>
              )}

              {/* Theme toggle */}
              <button onClick={toggleTheme} className="glass-icon-btn" aria-label="Toggle theme">
                {isDark ? (
                  <Sun className="w-[18px] h-[18px] text-amber-400" strokeWidth={2} />
                ) : (
                  <Moon className="w-[18px] h-[18px] text-surface-500" strokeWidth={2} />
                )}
              </button>

              {/* Profile */}
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 pl-2 pr-1.5 py-1.5 rounded-xl hover:bg-white/10 dark:hover:bg-white/5 transition-all duration-200"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center ring-2 ring-white/20 dark:ring-white/10">
                      <User className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-surface-700 dark:text-surface-300 max-w-[100px] truncate">
                      {displayName}
                    </span>
                    <ChevronDown className={cn('w-3.5 h-3.5 text-surface-400 transition-transform duration-200', profileOpen && 'rotate-180')} strokeWidth={2.2} />
                  </button>

                  {/* Profile Dropdown — Glass panel */}
                  {profileOpen && (
                    <div className="absolute right-0 top-full mt-3 w-60 glass-dropdown animate-glass-in">
                      <div className="p-3 border-b border-white/10 dark:border-white/5">
                        <p className="text-xs text-surface-500 dark:text-surface-400 font-medium truncate">{user.email}</p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        {dropdownItems.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                              'flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150',
                              isActive(item.path)
                                ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                                : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                            )}
                          >
                            <item.icon className="w-4 h-4" strokeWidth={2} />
                            {t(item.tKey)}
                          </Link>
                        ))}
                      </div>
                      <div className="p-1.5 border-t border-white/10 dark:border-white/5">
                        <button
                          onClick={() => signOut()}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <LogOut className="w-4 h-4" strokeWidth={2} />
                          {t('logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : guestUser ? (
                <div className="flex items-center gap-2 ml-1">
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 dark:bg-white/5 border border-white/10">
                    <UserCircle className="w-4 h-4 text-surface-400" strokeWidth={1.8} />
                    <span className="text-xs font-medium text-surface-500 dark:text-surface-400">{guestUser.guestId}</span>
                  </div>
                  <Link to="/register" className="btn-primary text-xs py-2 px-3.5">
                    {t('upgrade')}
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link to="/login" className="glass-btn-secondary text-xs sm:text-sm py-2 px-3.5">
                    {t('sign_in')}
                  </Link>
                  <Link to="/register" className="btn-primary text-xs sm:text-sm py-2 px-3.5 sm:px-4">
                    {t('get_started')}
                  </Link>
                </div>
              )}

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden glass-icon-btn"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" strokeWidth={2.2} />
                ) : (
                  <Menu className="w-5 h-5" strokeWidth={2.2} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ═══ Mobile Glass Menu ═══ */}
        <div
          className={cn(
            'md:hidden transition-all duration-300 ease-out overflow-hidden',
            mobileMenuOpen ? 'max-h-[85vh] opacity-100' : 'max-h-0 opacity-0'
          )}
        >
          <div className="mx-3 mt-2 liquid-glass-mobile rounded-2xl overflow-hidden">
            <div className="px-4 py-3 space-y-0.5 max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-thin">
              {mainNav.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                    isActive(item.path)
                      ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                      : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                  )}
                >
                  <item.icon className="w-5 h-5" strokeWidth={isActive(item.path) ? 2.3 : 1.8} />
                  {t(item.tKey)}
                  {isActive(item.path) && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 shadow-[0_0_6px_rgba(14,165,233,0.6)]" />
                  )}
                </Link>
              ))}

              <Link
                to="/telegram"
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive('/telegram')
                    ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                )}
              >
                <Send className="w-5 h-5" strokeWidth={1.8} />
                {t('telegram')}
              </Link>

              <Link
                to="/writing-tools"
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive('/writing-tools')
                    ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                )}
              >
                <PenLine className="w-5 h-5" strokeWidth={1.8} />
                {t('writing_tools')}
              </Link>

              {canInstall && (
                <button
                  onClick={() => { triggerInstall(); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-primary-600 dark:text-primary-400 bg-primary-500/10 hover:bg-primary-500/15 transition-all duration-200"
                >
                  <Download className="w-5 h-5" strokeWidth={1.8} />
                  {t('install')}
                </button>
              )}

              {user && (
                <>
                  <div className="border-t border-white/10 dark:border-white/5 my-2" />
                  <div className="text-[10px] font-bold text-surface-400 uppercase tracking-wider px-4 py-2">{t('vocabulary')}</div>
                  {dropdownItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                        isActive(item.path)
                          ? 'bg-primary-500/10 text-primary-700 dark:text-primary-300'
                          : 'text-surface-600 dark:text-surface-400 hover:bg-white/10 dark:hover:bg-white/5'
                      )}
                    >
                      <item.icon className="w-5 h-5" strokeWidth={1.8} />
                      {t(item.tKey)}
                    </Link>
                  ))}
                  <div className="border-t border-white/10 dark:border-white/5 my-2" />
                  <button
                    onClick={() => signOut()}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="w-5 h-5" strokeWidth={1.8} />
                    Logout
                  </button>
                </>
              )}
              {!user && (
                <div className="pt-3 border-t border-white/10 dark:border-white/5 mt-2">
                  {guestUser && (
                    <div className="flex items-center gap-2 px-4 py-2 mb-2 text-xs text-surface-400">
                      <UserCircle className="w-4 h-4" strokeWidth={1.8} />
                      <span>{guestUser.guestId}</span>
                      <span className="ml-auto px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold uppercase">Guest</span>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <Link to="/login" className="flex-1 glass-btn-secondary text-sm py-2.5 text-center">
                      {t('sign_in')}
                    </Link>
                    <Link to="/register" className="flex-1 btn-primary text-sm py-2.5 text-center">
                      {guestUser ? t('upgrade') : t('get_started')}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-[84px] min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
