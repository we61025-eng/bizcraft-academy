import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { getCourses, getDomains } from '@/lib/repository';
import { CourseCard } from '@/components/CourseCard';
import { DomainIcon } from '@/components/DomainIcon';
import type { CourseLevel } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string; level?: string; q?: string }>;
}) {
  const params = await searchParams;
  const domainSlug = params.domain || undefined;
  const level =
    params.level === 'beginner' || params.level === 'intermediate'
      ? (params.level as CourseLevel)
      : undefined;
  const query = params.q || undefined;

  const [domains, courses] = await Promise.all([
    getDomains(false),
    getCourses({ domainSlug, level, query, includeUnpublished: false }),
  ]);

  const buildHref = (overrides: { domain?: string; level?: string; q?: string }) => {
    const next = new URLSearchParams();
    const d = overrides.domain !== undefined ? overrides.domain : domainSlug;
    const l = overrides.level !== undefined ? overrides.level : level;
    const q = overrides.q !== undefined ? overrides.q : query;
    if (d) next.set('domain', d);
    if (l) next.set('level', l);
    if (q) next.set('q', q);
    const qs = next.toString();
    return qs ? `/explore?${qs}` : '/explore';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          課程探索中心
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
          探索 8 大商管與職場技能領域
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          全部課程皆免費開放學習；你可以依主題領域、難度或關鍵字快速找到目標課程。
        </p>
      </div>

      {/* Search + Level Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6">
        <form action="/explore" method="GET" className="relative flex-1 max-w-md">
          {domainSlug && <input type="hidden" name="domain" value={domainSlug} />}
          {level && <input type="hidden" name="level" value={level} />}
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={query ?? ''}
            placeholder="搜尋課程名稱、財務指標、商業主題..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
          />
        </form>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400 mr-1" />
          {[
            { id: '', label: '全部難度' },
            { id: 'beginner', label: '入門友善' },
            { id: 'intermediate', label: '中階實戰' },
          ].map((item) => {
            const active = (level ?? '') === item.id;
            return (
              <Link
                key={item.id || 'all'}
                href={buildHref({ level: item.id })}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-brand-400'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Domain Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          href={buildHref({ domain: '' })}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
            !domainSlug
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400'
          }`}
        >
          全部領域
        </Link>
        {domains.map((d) => {
          const active = domainSlug === d.slug;
          return (
            <Link
              key={d.id}
              href={buildHref({ domain: d.slug })}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-brand-400'
              }`}
            >
              <DomainIcon name={d.icon} className="h-3.5 w-3.5" />
              {d.title}
            </Link>
          );
        })}
      </div>

      {/* Course Grid */}
      {courses.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center">
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            此分類目前尚未上架課程
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            管理員可隨時於 <Link href="/admin" className="text-brand-600 underline font-semibold">/admin 管理後台</Link> 新增課程並即時上架，無需重新部署。
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex items-center rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-bold"
          >
            檢視全部課程
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
