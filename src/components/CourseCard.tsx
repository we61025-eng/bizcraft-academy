import Link from 'next/link';
import { Clock, BookOpen, HelpCircle, ArrowRight } from 'lucide-react';
import { DomainIcon, getAccentStyle } from './DomainIcon';
import type { EnrichedCourse } from '@/lib/types';

interface CourseCardProps {
  course: EnrichedCourse;
  progressPct?: number | null;
}

export function CourseCard({ course, progressPct }: CourseCardProps) {
  const accent = getAccentStyle(course.domain?.accentColor ?? 'indigo');

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition duration-200"
    >
      {/* Top Visual Banner */}
      <div className="relative h-36 overflow-hidden bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 p-5 flex flex-col justify-between">
        {course.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.coverImageUrl}
            alt={course.title}
            className="absolute inset-0 h-full w-full object-cover opacity-40 group-hover:scale-105 transition duration-300"
          />
        )}
        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white">
            <DomainIcon
              name={course.domain?.icon ?? 'Briefcase'}
              className="h-3.5 w-3.5"
            />
            {course.domain?.title ?? '商管金融'}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              course.level === 'beginner'
                ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/30'
                : 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
            }`}
          >
            {course.level === 'beginner' ? '入門友善' : '中階實戰'}
          </span>
        </div>

        <div className="relative">
          <h3 className="text-lg font-extrabold text-white line-clamp-1 group-hover:text-brand-200 transition">
            {course.title}
          </h3>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5 line-clamp-1">
            {course.subtitle}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {course.description}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {typeof progressPct === 'number' && progressPct > 0 && (
            <div>
              <div className="flex justify-between text-[11px] font-semibold mb-1">
                <span className={accent.text}>學習進度</span>
                <span className="text-slate-600 dark:text-slate-300">{progressPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {course.lessonCount} 單元
              </span>
              <span className="inline-flex items-center gap-1">
                <HelpCircle className="h-3.5 w-3.5" />
                {course.questionCount} 題
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.estimatedMinutes} 分
              </span>
            </div>
            <ArrowRight className="h-4 w-4 text-brand-500 group-hover:translate-x-1 transition" />
          </div>
        </div>
      </div>
    </Link>
  );
}
