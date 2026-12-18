import {
  Briefcase,
  TrendingUp,
  FileSpreadsheet,
  Globe,
  BarChart3,
  Table2,
  Presentation,
  Sparkles,
  BookOpen,
  Calculator,
  Lightbulb,
  Target,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Briefcase,
  TrendingUp,
  FileSpreadsheet,
  Globe,
  BarChart3,
  Table2,
  Presentation,
  Sparkles,
  BookOpen,
  Calculator,
  Lightbulb,
  Target,
};

export const DOMAIN_ICON_NAMES = Object.keys(ICON_MAP);

export const ACCENT_STYLES: Record<
  string,
  { bg: string; text: string; border: string; badge: string }
> = {
  indigo: {
    bg: 'bg-indigo-100 dark:bg-indigo-950/70',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  },
  emerald: {
    bg: 'bg-emerald-100 dark:bg-emerald-950/70',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  },
  amber: {
    bg: 'bg-amber-100 dark:bg-amber-950/70',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800/70',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  },
  sky: {
    bg: 'bg-sky-100 dark:bg-sky-950/70',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-800/70',
    badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  },
  violet: {
    bg: 'bg-violet-100 dark:bg-violet-950/70',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'border-violet-200 dark:border-violet-800/70',
    badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
  },
  teal: {
    bg: 'bg-teal-100 dark:bg-teal-950/70',
    text: 'text-teal-600 dark:text-teal-400',
    border: 'border-teal-200 dark:border-teal-800/70',
    badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
  },
  rose: {
    bg: 'bg-rose-100 dark:bg-rose-950/70',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-800/70',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  },
  fuchsia: {
    bg: 'bg-fuchsia-100 dark:bg-fuchsia-950/70',
    text: 'text-fuchsia-600 dark:text-fuchsia-400',
    border: 'border-fuchsia-200 dark:border-fuchsia-800/70',
    badge: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300',
  },
};

export function getAccentStyle(color: string) {
  return ACCENT_STYLES[color] ?? ACCENT_STYLES.indigo;
}

export function DomainIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name] ?? Briefcase;
  return <Icon className={className} />;
}
