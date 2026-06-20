/**
 * Lingua Translate AI Logo Component
 *
 * Variants:
 *  "icon"    – square icon only (default 36×36)
 *  "navbar"  – icon + wordmark, horizontal
 *  "loading" – large centred icon + wordmark, stacked
 *
 * The mark is a speech bubble whose tail doubles as the serif foot
 * of the letter "L". Circuit-dot accents live inside the bubble.
 * Blue-to-violet gradient works on both light and dark backgrounds.
 */

import { cn } from '../lib/utils';

// ─── Gradient IDs must be unique per page instance if needed;
//     using fixed IDs is fine since the same gradient is reused.

interface LogoIconProps {
  size?: number;
  className?: string;
}

export function LogoIcon({ size = 36, className }: LogoIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Lingua Translate AI"
    >
      <defs>
        {/* Main blue→violet gradient */}
        <linearGradient id="lb-grad-main" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="55%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        {/* Lighter fill for interior */}
        <linearGradient id="lb-grad-inner" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.12" />
        </linearGradient>
        {/* Glow filter */}
        <filter id="lb-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        {/* Shadow drop for bubble */}
        <filter id="lb-shadow" x="-10%" y="-10%" width="130%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#6366f1" floodOpacity="0.30" />
        </filter>
      </defs>

      {/* ── Rounded square background ───────────────────────────────────── */}
      <rect width="40" height="40" rx="11" fill="url(#lb-grad-main)" filter="url(#lb-shadow)" />

      {/* ── Speech bubble body (rounded rect) ──────────────────────────── */}
      {/* The tail (triangle) points down-left, echoing the foot of an "L" */}
      <path
        d="M9 8.5 C9 7.12 10.12 6 11.5 6 H28.5 C29.88 6 31 7.12 31 8.5 V22.5 C31 23.88 29.88 25 28.5 25 H20 L14.5 31 V25 H11.5 C10.12 25 9 23.88 9 22.5 Z"
        fill="rgba(255,255,255,0.18)"
        stroke="rgba(255,255,255,0.50)"
        strokeWidth="0.8"
      />

      {/* ── Letter "L" inside bubble ────────────────────────────────────── */}
      {/* Vertical stroke */}
      <rect x="13" y="10" width="3.2" height="11.5" rx="1.4" fill="white" />
      {/* Horizontal stroke */}
      <rect x="13" y="18.8" width="9" height="2.8" rx="1.4" fill="white" />

      {/* ── Circuit / AI accent dots ─────────────────────────────────────── */}
      {/* Three small dots suggesting neural connections */}
      <circle cx="25.5" cy="11.5" r="1.3" fill="rgba(255,255,255,0.85)" />
      <circle cx="25.5" cy="15.5" r="1.3" fill="rgba(255,255,255,0.85)" />
      <circle cx="25.5" cy="19.5" r="1.3" fill="rgba(255,255,255,0.85)" />
      {/* Connecting line */}
      <line x1="25.5" y1="11.5" x2="25.5" y2="19.5" stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" />
      {/* Small tick right of middle dot */}
      <line x1="25.5" y1="15.5" x2="28.2" y2="15.5" stroke="rgba(255,255,255,0.50)" strokeWidth="0.7" />
      <circle cx="28.2" cy="15.5" r="0.8" fill="rgba(255,255,255,0.7)" />
    </svg>
  );
}

// ─── Wordmark ──────────────────────────────────────────────────────────────

interface LogoWordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Just the "Lingua Translate AI" text, gradient-coloured. */
export function LogoWordmark({ size = 'md', className }: LogoWordmarkProps) {
  const cls = {
    sm: 'text-base font-bold tracking-tight',
    md: 'text-lg font-bold tracking-tight',
    lg: 'text-2xl font-extrabold tracking-tight',
  }[size];

  return (
    <span
      className={cn(
        cls,
        'bg-clip-text text-transparent bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500',
        className,
      )}
    >
      Lingua Translate AI
    </span>
  );
}

// ─── Navbar logo (icon + wordmark, horizontal) ─────────────────────────────

interface NavbarLogoProps {
  className?: string;
}

export function NavbarLogo({ className }: NavbarLogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoIcon size={36} />
      <LogoWordmark size="md" className="hidden sm:block" />
    </span>
  );
}

// ─── Loading screen logo (large, stacked) ──────────────────────────────────

interface LoadingLogoProps {
  className?: string;
}

export function LoadingLogo({ className }: LoadingLogoProps) {
  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      {/* Pulse ring */}
      <div className="relative">
        <div className="absolute inset-0 rounded-[22px] bg-gradient-to-br from-sky-400/30 to-violet-400/30 blur-[14px] scale-125 animate-pulse" />
        <LogoIcon size={72} className="relative" />
      </div>
      <LogoWordmark size="lg" />
      <p className="text-sm text-surface-400 dark:text-surface-500 font-medium tracking-wide animate-pulse">
        AI Language &amp; Translation Assistant
      </p>
    </div>
  );
}

// ─── Default export: icon only ─────────────────────────────────────────────

export default LogoIcon;
