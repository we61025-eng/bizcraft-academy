import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  PlayCircle,
  Clock,
  BookOpen,
  CheckCircle2,
  Circle,
  SlidersHorizontal,
  HelpCircle,
} from 'lucide-react';
import {
  getCourseBySlug,
  getUserAllProgress,
  getUserBookmarks,
} from '@/lib/repository';
import { getCurrentUser } from '@/lib/auth';
import { DomainIcon } from '@/components/DomainIcon';
import { CourseBookmarkButton } from '@/components/CourseBookmarkButton';

export const dynamic = 'force-dynamic';

export default async function CourseOverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, user] = await Promise.all([
    getCourseBySlug(slug, false),
    getCurrentUser(),
  ]);

  if (!course) notFound();

  const [progress, bookmarks] = user
    ? await Promise.all([getUserAllProgress(user.id), getUserBookmarks(user.id)])
    : [[], []];

  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lessonId)
  );
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const completedInCourse = allLessons.filter((l) => completedSet.has(l.id)).length;
  const progressPct =
    allLessons.length > 0
      ? Math.round((completedInCourse / allLessons.length) * 100)
      : 0;

  const isCourseBookmarked = bookmarks.some(
    (b) => b.courseId === course.id && b.lessonId === null
  );

  const nextToLearn =
    allLessons.find((l) => !completedSet.has(l.id)) ?? allLessons[0] ?? null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        返回課程探索
      </Link>

      {/* Hero Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card mb-10">
        <div className="relative bg-gradient-to-br from-slate-900 via-brand-900 to-indigo-950 p-7 sm:p-10 text-white">
          {course.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.coverImageUrl}
              alt={course.title}
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
          )}
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {course.domain && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-xs font-bold">
                  <DomainIcon name={course.domain.icon} className="h-3.5 w-3.5" />
                  {course.domain.title}
                </span>
              )}
              <span className="rounded-full bg-emerald-400/20 border border-emerald-300/30 px-3 py-1 text-xs font-bold text-emerald-200">
                {course.level === 'beginner' ? '入門友善' : '中階實戰'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                <Clock className="h-3.5 w-3.5" />約 {course.estimatedMinutes} 分鐘
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                <BookOpen className="h-3.5 w-3.5" />
                {allLessons.length} 個單元
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              {course.title}
            </h1>
            <p className="text-base sm:text-lg text-brand-100 font-medium mt-2">
              {course.subtitle}
            </p>
            <p className="text-sm text-slate-300 mt-4 max-w-3xl leading-relaxed">
              {course.description}
            </p>
          </div>
        </div>

        {/* Action & Progress Bar */}
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-600 dark:text-slate-400">
                {user ? '你的學習進度' : '登入後即可自動記錄學習進度'}
              </span>
              <span className="text-brand-600 dark:text-brand-400">
                {completedInCourse} / {allLessons.length} 單元（{progressPct}%）
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <CourseBookmarkButton
              courseId={course.id}
              coursePath={`/courses/${course.slug}`}
              initialBookmarked={isCourseBookmarked}
              isLoggedIn={Boolean(user)}
            />
            {nextToLearn && (
              <Link
                href={`/learn/${course.slug}/${nextToLearn.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 text-sm font-bold shadow-interactive transition"
              >
                <PlayCircle className="h-4 w-4" />
                {completedInCourse > 0 ? '繼續學習' : '開始第一堂課'}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum Tree */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-5">
          完整課程大綱
        </h2>
        <div className="space-y-5">
          {course.chapters.map((chapter, chIdx) => (
            <div
              key={chapter.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card"
            >
              <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  CHAPTER {chIdx + 1}
                </p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {chapter.title}
                </h3>
                {chapter.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {chapter.description}
                  </p>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {chapter.lessons.map((lesson) => {
                  const done = completedSet.has(lesson.id);
                  return (
                    <Link
                      key={lesson.id}
                      href={`/learn/${course.slug}/${lesson.slug}`}
                      className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-brand-50/40 dark:hover:bg-brand-950/20 transition group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-300 dark:text-slate-700 group-hover:text-brand-500 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 truncate">
                            {lesson.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {lesson.estimatedMinutes} 分鐘
                            </span>
                            {lesson.simulatorType !== 'none' && (
                              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                <SlidersHorizontal className="h-3 w-3" />
                                內含互動模擬器
                              </span>
                            )}
                            {lesson.questionCount > 0 && (
                              <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 font-semibold">
                                <HelpCircle className="h-3 w-3" />
                                {lesson.questionCount} 題測驗
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-brand-600 dark:text-brand-400 shrink-0">
                        進入學習 →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
