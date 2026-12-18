'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Trash2,
  Edit3,
  Upload,
  FolderKanban,
  BookOpen,
  Layers,
  CheckCircle2,
  EyeOff,
} from 'lucide-react';
import {
  deleteCourseAction,
  deleteDomainAction,
  saveCourseAction,
  saveDomainAction,
} from '@/app/actions';
import {
  ACCENT_STYLES,
  DOMAIN_ICON_NAMES,
  DomainIcon,
  getAccentStyle,
} from '@/components/DomainIcon';
import { slugify } from '@/lib/utils';
import type { CourseLevel, Domain, EnrichedCourse } from '@/lib/types';

interface Props {
  domains: Domain[];
  courses: EnrichedCourse[];
  stats: {
    domainCount: number;
    courseCount: number;
    publishedCourseCount: number;
    lessonCount: number;
    questionCount: number;
  };
}

export function AdminOverviewClient({ domains, courses, stats }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<'courses' | 'domains'>('courses');
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New/Edit Course Form State
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSlug, setCourseSlug] = useState('');
  const [courseDomainId, setCourseDomainId] = useState(domains[0]?.id ?? '');
  const [courseSubtitle, setCourseSubtitle] = useState('');
  const [courseDescription, setCourseDescription] = useState('');
  const [courseLevel, setCourseLevel] = useState<CourseLevel>('beginner');
  const [courseMinutes, setCourseMinutes] = useState(30);
  const [courseCover, setCourseCover] = useState('');
  const [coursePublished, setCoursePublished] = useState(true);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Domain Form State
  const [editingDomainId, setEditingDomainId] = useState<string | undefined>(undefined);
  const [showDomainForm, setShowDomainForm] = useState(false);
  const [domainTitle, setDomainTitle] = useState('');
  const [domainSlug, setDomainSlug] = useState('');
  const [domainDesc, setDomainDesc] = useState('');
  const [domainIcon, setDomainIcon] = useState('Briefcase');
  const [domainColor, setDomainColor] = useState('indigo');
  const [domainOrder, setDomainOrder] = useState(domains.length + 1);
  const [domainPublished, setDomainPublished] = useState(true);

  const handleUploadCover = async (file: File) => {
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setCourseCover(data.url);
        setStatusMsg('課程封面圖片上傳成功！');
      } else {
        setStatusMsg(data.error || '圖片上傳失敗');
      }
    } finally {
      setUploadingCover(false);
    }
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDomainId) return;
    startTransition(async () => {
      const res = await saveCourseAction({
        domainId: courseDomainId,
        slug: courseSlug.trim() || slugify(courseTitle),
        title: courseTitle.trim(),
        subtitle: courseSubtitle.trim(),
        description: courseDescription.trim(),
        level: courseLevel,
        coverImageUrl: courseCover.trim() || null,
        estimatedMinutes: Number(courseMinutes) || 30,
        sortOrder: courses.length + 1,
        isPublished: coursePublished,
      });
      if (res.ok) {
        setShowCourseForm(false);
        setCourseTitle('');
        setCourseSlug('');
        setCourseSubtitle('');
        setCourseDescription('');
        setCourseCover('');
        setStatusMsg(`已建立課程「${res.data.title}」，可直接點選進入編輯章節與單元！`);
        router.refresh();
      }
    });
  };

  const handleDeleteCourse = (id: string, title: string) => {
    if (!window.confirm(`確定要刪除課程「${title}」及其底下的所有章節、單元與題目嗎？`)) {
      return;
    }
    startTransition(async () => {
      await deleteCourseAction(id);
      setStatusMsg(`已刪除課程「${title}」`);
      router.refresh();
    });
  };

  const openEditDomain = (d: Domain) => {
    setEditingDomainId(d.id);
    setDomainTitle(d.title);
    setDomainSlug(d.slug);
    setDomainDesc(d.description);
    setDomainIcon(d.icon);
    setDomainColor(d.accentColor);
    setDomainOrder(d.sortOrder);
    setDomainPublished(d.isPublished);
    setShowDomainForm(true);
  };

  const openNewDomain = () => {
    setEditingDomainId(undefined);
    setDomainTitle('');
    setDomainSlug('');
    setDomainDesc('');
    setDomainIcon('Briefcase');
    setDomainColor('indigo');
    setDomainOrder(domains.length + 1);
    setDomainPublished(true);
    setShowDomainForm(true);
  };

  const handleSaveDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainTitle.trim()) return;
    startTransition(async () => {
      const res = await saveDomainAction({
        id: editingDomainId,
        slug: domainSlug.trim() || slugify(domainTitle),
        title: domainTitle.trim(),
        description: domainDesc.trim(),
        icon: domainIcon,
        accentColor: domainColor,
        sortOrder: Number(domainOrder) || 1,
        isPublished: domainPublished,
      });
      if (res.ok) {
        setShowDomainForm(false);
        setStatusMsg(`已儲存領域「${res.data.title}」`);
        router.refresh();
      }
    });
  };

  const handleDeleteDomain = (id: string, title: string) => {
    if (!window.confirm(`確定要刪除領域「${title}」？這也會刪除該領域底下的課程！`)) {
      return;
    }
    startTransition(async () => {
      await deleteDomainAction(id);
      setStatusMsg(`已刪除領域「${title}」`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AdminStat label="學習領域" value={stats.domainCount} />
        <AdminStat
          label="課程總數"
          value={`${stats.courseCount}（上架 ${stats.publishedCourseCount}）`}
        />
        <AdminStat label="教學單元" value={stats.lessonCount} />
        <AdminStat label="測驗題庫" value={stats.questionCount} />
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-emerald-600 underline"
          >
            關閉
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('courses')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'courses'
                ? 'bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            課程管理 ({courses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('domains')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'domains'
                ? 'bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <FolderKanban className="h-4 w-4" />
            領域管理 ({domains.length})
          </button>
        </div>

        {tab === 'courses' ? (
          <button
            type="button"
            onClick={() => setShowCourseForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold transition"
          >
            <Plus className="h-4 w-4" />
            新增課程
          </button>
        ) : (
          <button
            type="button"
            onClick={openNewDomain}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-bold transition"
          >
            <Plus className="h-4 w-4" />
            新增領域
          </button>
        )}
      </div>

      {/* COURSES TAB */}
      {tab === 'courses' && (
        <div className="space-y-6">
          {showCourseForm && (
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl border-2 border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-card"
            >
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                建立新課程
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">所屬領域 *</label>
                  <select
                    value={courseDomainId}
                    onChange={(e) => setCourseDomainId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">課程標題 *</label>
                  <input
                    type="text"
                    required
                    value={courseTitle}
                    onChange={(e) => {
                      setCourseTitle(e.target.value);
                      if (!courseSlug) setCourseSlug(slugify(e.target.value));
                    }}
                    placeholder="例如：Excel 商業函數與儀表板實戰"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">網址代稱 (Slug)</label>
                  <input
                    type="text"
                    value={courseSlug}
                    onChange={(e) => setCourseSlug(e.target.value)}
                    placeholder="excel-dashboard-101"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">一句話副標</label>
                  <input
                    type="text"
                    value={courseSubtitle}
                    onChange={(e) => setCourseSubtitle(e.target.value)}
                    placeholder="從零上手樞紐分析與自動化商業報表"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">難度</label>
                  <select
                    value={courseLevel}
                    onChange={(e) => setCourseLevel(e.target.value as CourseLevel)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    <option value="beginner">入門友善</option>
                    <option value="intermediate">中階實戰</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">預估學習時數（分鐘）</label>
                  <input
                    type="number"
                    min={5}
                    value={courseMinutes}
                    onChange={(e) => setCourseMinutes(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">課程詳細介紹</label>
                <textarea
                  rows={3}
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">課程封面圖（可貼網址或直接上傳）</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={courseCover}
                    onChange={(e) => setCourseCover(e.target.value)}
                    placeholder="https://... 或點右側按鈕上傳圖片"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold cursor-pointer hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingCover ? '上傳中...' : '上傳圖片'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadCover(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={coursePublished}
                    onChange={(e) => setCoursePublished(e.target.checked)}
                    className="rounded accent-brand-600"
                  />
                  建立後立即公開上架
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCourseForm(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 text-xs font-bold"
                  >
                    {isPending ? '建立中...' : '儲存並建立課程'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Courses Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">課程名稱</th>
                    <th className="px-5 py-3.5">領域</th>
                    <th className="px-5 py-3.5">架構統計</th>
                    <th className="px-5 py-3.5">狀態</th>
                    <th className="px-5 py-3.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {courses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{c.subtitle}</p>
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {c.domain?.title ?? '-'}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                        {c.chapterCount} 章 · {c.lessonCount} 單元 · {c.questionCount} 題
                      </td>
                      <td className="px-5 py-4">
                        {c.isPublished ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-bold">
                            <CheckCircle2 className="h-3 w-3" /> 已上架
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2.5 py-0.5 text-xs font-bold">
                            <EyeOff className="h-3 w-3" /> 草稿
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap space-x-2">
                        <Link
                          href={`/admin/courses/${c.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 px-3 py-1.5 text-xs font-bold hover:bg-brand-100"
                        >
                          <Layers className="h-3.5 w-3.5" />
                          管理章節與單元
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c.id, c.title)}
                          className="inline-flex items-center rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 px-2.5 py-1.5 text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DOMAINS TAB */}
      {tab === 'domains' && (
        <div className="space-y-6">
          {showDomainForm && (
            <form
              onSubmit={handleSaveDomain}
              className="rounded-2xl border-2 border-brand-200 dark:border-brand-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-card"
            >
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {editingDomainId ? '編輯學習領域' : '新增學習領域'}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">領域名稱 *</label>
                  <input
                    type="text"
                    required
                    value={domainTitle}
                    onChange={(e) => setDomainTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">網址代稱 (Slug)</label>
                  <input
                    type="text"
                    value={domainSlug}
                    onChange={(e) => setDomainSlug(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">圖示</label>
                  <select
                    value={domainIcon}
                    onChange={(e) => setDomainIcon(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {DOMAIN_ICON_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">主題色</label>
                  <select
                    value={domainColor}
                    onChange={(e) => setDomainColor(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  >
                    {Object.keys(ACCENT_STYLES).map((color) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">排序順序</label>
                  <input
                    type="number"
                    value={domainOrder}
                    onChange={(e) => setDomainOrder(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={domainPublished}
                      onChange={(e) => setDomainPublished(e.target.checked)}
                    />
                    公開顯示於前台
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">領域簡介</label>
                <textarea
                  rows={2}
                  value={domainDesc}
                  onChange={(e) => setDomainDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDomainForm(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-brand-600 text-white px-5 py-2 text-xs font-bold"
                >
                  儲存領域
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {domains.map((d) => {
              const accent = getAccentStyle(d.accentColor);
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start justify-between gap-4 shadow-card"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`h-10 w-10 rounded-xl ${accent.bg} ${accent.text} flex items-center justify-center shrink-0`}
                    >
                      <DomainIcon name={d.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {d.sortOrder}. {d.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{d.description}</p>
                      <p className="text-[11px] font-mono text-slate-400 mt-1">
                        /{d.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditDomain(d)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDomain(d.id, d.title)}
                      className="rounded-lg border border-rose-200 dark:border-rose-900 p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-card">
      <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{value}</p>
    </div>
  );
}
