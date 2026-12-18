import Link from 'next/link';
import {
  ArrowRight,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  RotateCw,
  BookOpen,
} from 'lucide-react';
import { getCourses, getDomains, getUserAllProgress } from '@/lib/repository';
import { getCurrentUser } from '@/lib/auth';
import { DomainIcon, getAccentStyle } from '@/components/DomainIcon';
import { CourseCard } from '@/components/CourseCard';
import { HomeSimulatorShowcase } from '@/components/HomeSimulatorShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [domains, courses, user] = await Promise.all([
    getDomains(false),
    getCourses({ includeUnpublished: false }),
    getCurrentUser(),
  ]);

  const progress = user ? await getUserAllProgress(user.id) : [];
  const completedCount = progress.filter((p) => p.completed).length;

  return (
    <div className="pb-12">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-white via-brand-50/40 to-slate-50 dark:from-slate-950 dark:via-brand-950/20 dark:to-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-950/70 px-3.5 py-1.5 text-xs font-bold text-brand-700 dark:text-brand-300 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              免費互動式商管・金融・財務・職場學習平台
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              用互動視覺化，把
              <span className="bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-500 bg-clip-text text-transparent">
                商業與財務
              </span>
              學成實戰直覺
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              告別死背公式與枯燥投影片。在「商研所 BizCraft」，你可以親手拖動複利、損益兩平與財報比率模擬器，搭配 5 種題型即時批改與錯題複習本，從零基礎一步步建立商業決策力。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-6 py-3.5 text-sm font-bold shadow-interactive active:translate-y-0.5 transition"
              >
                立即免費探索課程
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#live-simulator"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-400 text-slate-800 dark:text-slate-100 px-6 py-3.5 text-sm font-bold transition"
              >
                <SlidersHorizontal className="h-4 w-4 text-brand-500" />
                先玩玩互動模擬器
              </a>
            </div>

            {/* Trust / Feature Highlights */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                <span>免登入直接讀課與試算</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <BookOpen className="h-5 w-5 text-brand-500 shrink-0" />
                <span>財務公式 + 5 題型即時詳解</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300">
                <RotateCw className="h-5 w-5 text-amber-500 shrink-0" />
                <span>自動收錄錯題複習本</span>
              </div>
            </div>

            {user && (
              <div className="mt-6 inline-flex items-center gap-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <span>歡迎回來，{user.fullName}！</span>
                <span>已完成 {completedCount} 個單元</span>
                <Link href="/dashboard" className="underline font-bold">
                  前往儀表板 →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8 Domains Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              學習地圖 · 8 大核心領域
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              選擇你想強化的商業與職場能力
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
          >
            瀏覽所有課程 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {domains.map((domain) => {
            const accent = getAccentStyle(domain.accentColor);
            const domainCourses = courses.filter((c) => c.domainId === domain.id);
            return (
              <Link
                key={domain.id}
                href={`/explore?domain=${domain.slug}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`h-11 w-11 rounded-xl ${accent.bg} ${accent.text} flex items-center justify-center`}
                    >
                      <DomainIcon name={domain.icon} className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      {domainCourses.length} 門課程
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition">
                    {domain.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {domain.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              精選實戰課程
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              從第一堂互動課開始上手
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline inline-flex items-center gap-1"
          >
            篩選全部課程 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* Interactive Simulators Playground */}
      <section
        id="live-simulator"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            邊調參數邊理解
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            立即體驗 3 大商管金融互動模擬器
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            每個模擬器都可直接嵌入課程單元並套用不同商業情境，讓你親眼看見數字背後的槓桿變化。
          </p>
        </div>

        <HomeSimulatorShowcase />
      </section>
    </div>
  );
}
