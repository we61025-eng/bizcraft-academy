import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  getLessonDetail,
  getQuizAttemptsForLesson,
  getUserAllProgress,
  getUserBookmarks,
} from '@/lib/repository';
import { getCurrentUser } from '@/lib/auth';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { SimulatorRenderer } from '@/components/simulators/SimulatorRenderer';
import { QuizRunner } from '@/components/quiz/QuizRunner';
import { LessonControls } from '@/components/LessonControls';

export const dynamic = 'force-dynamic';

export default async function LearnLessonPage({
  params,
}: {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}) {
  const { courseSlug, lessonSlug } = await params;

  const [detail, user] = await Promise.all([
    getLessonDetail(courseSlug, lessonSlug),
    getCurrentUser(),
  ]);

  if (!detail) notFound();

  const { course, chapter, lesson, questions, prevLesson, nextLesson } = detail;
  const lessonPath = `/learn/${course.slug}/${lesson.slug}`;

  const [progress, bookmarks, attempts] = user
    ? await Promise.all([
        getUserAllProgress(user.id),
        getUserBookmarks(user.id),
        getQuizAttemptsForLesson(user.id, lesson.id),
      ])
    : [[], [], []];

  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lessonId)
  );
  const allLessons = course.chapters.flatMap((ch) => ch.lessons);
  const completedCount = allLessons.filter((l) => completedSet.has(l.id)).length;
  const progressPct =
    allLessons.length > 0
      ? Math.round((completedCount / allLessons.length) * 100)
      : 0;

  const isCompleted = completedSet.has(lesson.id);
  const isBookmarked = bookmarks.some((b) => b.lessonId === lesson.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar: Course Navigation */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回課程總覽
          </Link>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
            {course.title}
          </h2>

          {/* Mini progress bar */}
          <div className="mt-4 mb-5">
            <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <span>課程完成度</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            {course.chapters.map((ch) => (
              <div key={ch.id}>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  {ch.title}
                </p>
                <div className="space-y-1">
                  {ch.lessons.map((item) => {
                    const isCurrent = item.id === lesson.id;
                    const done = completedSet.has(item.id);
                    return (
                      <Link
                        key={item.id}
                        href={`/learn/${course.slug}/${item.slug}`}
                        className={`flex items-start gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                          isCurrent
                            ? 'bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                        )}
                        <span className="leading-snug">{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content Column */}
        <article className="lg:col-span-9 min-w-0">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-card">
            {/* Lesson Meta Header */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400">
                <BookOpen className="h-3.5 w-3.5" />
                {chapter.title}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                預估 {lesson.estimatedMinutes} 分鐘
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {lesson.title}
            </h1>

            <div className="mt-5 pb-6 border-b border-slate-200 dark:border-slate-800">
              <LessonControls
                lessonId={lesson.id}
                courseId={course.id}
                lessonPath={lessonPath}
                initialCompleted={isCompleted}
                initialBookmarked={isBookmarked}
                isLoggedIn={Boolean(user)}
              />
            </div>

            {/* Markdown + LaTeX Lesson Content */}
            <div className="mt-6">
              <MarkdownRenderer content={lesson.contentMd} />
            </div>

            {/* Embedded Interactive Financial/Business Simulator */}
            <SimulatorRenderer
              type={lesson.simulatorType}
              config={lesson.simulatorConfig}
            />
          </div>

          {/* 5-Type Interactive Quiz Engine */}
          <QuizRunner
            lessonId={lesson.id}
            lessonPath={lessonPath}
            questions={questions}
            initialAttempts={attempts}
            isLoggedIn={Boolean(user)}
          />

          {/* Prev / Next Navigation */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevLesson ? (
              <Link
                href={`/learn/${course.slug}/${prevLesson.slug}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-brand-400 transition group"
              >
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                  <ArrowLeft className="h-3.5 w-3.5" /> 上一單元
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                  {prevLesson.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <Link
                href={`/learn/${course.slug}/${nextLesson.slug}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-right hover:border-brand-400 transition group"
              >
                <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-500">
                  下一單元 <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 group-hover:text-brand-600 dark:group-hover:text-brand-400">
                  {nextLesson.title}
                </p>
              </Link>
            ) : (
              <Link
                href={`/courses/${course.slug}`}
                className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 p-5 text-right hover:border-emerald-500 transition"
              >
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  課程最後一堂 🎉
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  返回課程總覽查看整體進度 →
                </p>
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
