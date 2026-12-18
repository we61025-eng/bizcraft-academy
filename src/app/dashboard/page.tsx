import Link from 'next/link';
import {
  CheckCircle2,
  Bookmark,
  History,
  RotateCw,
  LogIn,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import {
  getCourses,
  getCourseBySlug,
  getUserAllProgress,
  getUserBookmarks,
  getUserMistakes,
  getUserQuizHistory,
} from '@/lib/repository';
import { CourseCard } from '@/components/CourseCard';
import { formatDateTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 shadow-card">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            登入以開啟個人學習儀表板
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            你可以在不登入的情況下免費瀏覽全部課程；登入後即可雲端同步課程進度、收藏清單、歷史每次測驗紀錄與個人錯題複習本。
          </p>
          <Link
            href="/auth/login?next=/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 text-sm font-bold shadow-interactive transition"
          >
            <LogIn className="h-4 w-4" />
            立即免費登入
          </Link>
        </div>
      </div>
    );
  }

  const [courses, progress, bookmarks, quizHistory, mistakes] = await Promise.all([
    getCourses({ includeUnpublished: false }),
    getUserAllProgress(user.id),
    getUserBookmarks(user.id),
    getUserQuizHistory(user.id),
    getUserMistakes(user.id),
  ]);

  const completedSet = new Set(
    progress.filter((p) => p.completed).map((p) => p.lessonId)
  );
  const unmasteredMistakes = mistakes.filter((m) => !m.isMastered);

  // Compute per-course progress
  const courseProgressList = await Promise.all(
    courses.map(async (c) => {
      const full = await getCourseBySlug(c.slug, false);
      const allLessons = full?.chapters.flatMap((ch) => ch.lessons) ?? [];
      const done = allLessons.filter((l) => completedSet.has(l.id)).length;
      const pct =
        allLessons.length > 0 ? Math.round((done / allLessons.length) * 100) : 0;
      return { course: c, pct, done, total: allLessons.length };
    })
  );

  const bookmarkedCourseIds = new Set(
    bookmarks.filter((b) => b.courseId && !b.lessonId).map((b) => b.courseId!)
  );
  const bookmarkedCourses = courses.filter((c) => bookmarkedCourseIds.has(c.id));

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            個人學習儀表板
          </p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            你好，{user.fullName}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/mistakes"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-4 py-2.5 text-sm font-bold text-amber-800 dark:text-amber-300 hover:bg-amber-100 transition"
          >
            <RotateCw className="h-4 w-4" />
            錯題複習本（{unmasteredMistakes.length} 題待複習）
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-bold transition"
          >
            探索課程 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-500" />}
          label="已完成單元"
          value={`${completedSet.size}`}
          sub="持續累積實戰能力"
        />
        <StatCard
          icon={<History className="h-5 w-5 text-brand-500" />}
          label="累計測驗作答"
          value={`${quizHistory.length} 次`}
          sub={
            quizHistory.length > 0
              ? `平均 ${Math.round(
                  quizHistory.reduce((s, a) => s + a.score, 0) / quizHistory.length
                )} 分`
              : '尚未完成測驗'
          }
        />
        <StatCard
          icon={<RotateCw className="h-5 w-5 text-amber-500" />}
          label="待複習錯題"
          value={`${unmasteredMistakes.length} 題`}
          sub={`已掌握 ${mistakes.length - unmasteredMistakes.length} 題`}
        />
        <StatCard
          icon={<Bookmark className="h-5 w-5 text-rose-500" />}
          label="收藏項目"
          value={`${bookmarks.length}`}
          sub="課程與重點單元"
        />
      </div>

      {/* Courses Progress */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-500" />
            課程學習進度
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {courseProgressList.map(({ course, pct }) => (
            <CourseCard key={course.id} course={course} progressPct={pct} />
          ))}
        </div>
      </section>

      {/* Bookmarks */}
      {bookmarkedCourses.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Bookmark className="h-5 w-5 text-amber-500" />
            我的收藏課程
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {bookmarkedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>
      )}

      {/* Historical Quiz Attempts */}
      <section>
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <History className="h-5 w-5 text-brand-500" />
          歷史每次測驗作答紀錄
        </h2>

        {quizHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 p-8 text-center text-sm text-slate-500">
            還沒有測驗作答紀錄。進入任一課程單元完成隨堂測驗，成績與詳解紀錄就會自動出現在這裡！
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">作答時間</th>
                    <th className="px-5 py-3.5">課程 / 單元</th>
                    <th className="px-5 py-3.5">領域</th>
                    <th className="px-5 py-3.5">答對題數</th>
                    <th className="px-5 py-3.5 text-right">得分</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {quizHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/learn/${item.courseSlug}/${item.lessonSlug}#lesson-quiz`}
                          className="font-bold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400"
                        >
                          {item.lessonTitle}
                        </Link>
                        <p className="text-xs text-slate-500">{item.courseTitle}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {item.domainTitle}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-700 dark:text-slate-200">
                        {item.correctCount} / {item.totalCount}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-block rounded-full px-3 py-0.5 text-xs font-extrabold ${
                            item.score >= 80
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : item.score >= 60
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {item.score} 分
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {icon}
      </div>
      <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
        {value}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub}</p>
    </div>
  );
}
