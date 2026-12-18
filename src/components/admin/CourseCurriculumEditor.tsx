'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  FileEdit,
  Upload,
  SlidersHorizontal,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import {
  deleteChapterAction,
  deleteLessonAction,
  saveChapterAction,
  saveCourseAction,
  saveLessonAction,
} from '@/app/actions';
import { slugify } from '@/lib/utils';
import type { CourseLevel, CourseWithCurriculum, Domain } from '@/lib/types';

interface Props {
  course: CourseWithCurriculum;
  domains: Domain[];
}

export function CourseCurriculumEditor({ course, domains }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  // Course Meta
  const [domainId, setDomainId] = useState(course.domainId);
  const [title, setTitle] = useState(course.title);
  const [slug, setSlug] = useState(course.slug);
  const [subtitle, setSubtitle] = useState(course.subtitle);
  const [description, setDescription] = useState(course.description);
  const [level, setLevel] = useState<CourseLevel>(course.level);
  const [estimatedMinutes, setEstimatedMinutes] = useState(course.estimatedMinutes);
  const [coverImageUrl, setCoverImageUrl] = useState(course.coverImageUrl ?? '');
  const [isPublished, setIsPublished] = useState(course.isPublished);
  const [uploading, setUploading] = useState(false);

  // New Chapter
  const [newChapterTitle, setNewChapterTitle] = useState('');
  const [newChapterDesc, setNewChapterDesc] = useState('');

  // New Lesson per Chapter
  const [addingLessonChapterId, setAddingLessonChapterId] = useState<string | null>(null);
  const [newLessonTitle, setNewLessonTitle] = useState('');

  const handleUploadCover = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setCoverImageUrl(data.url);
        setToast('封面圖片已上傳，請點「儲存課程資訊」套用。');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await saveCourseAction({
        id: course.id,
        domainId,
        slug: slug.trim() || slugify(title),
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        level,
        coverImageUrl: coverImageUrl.trim() || null,
        estimatedMinutes: Number(estimatedMinutes) || 30,
        sortOrder: course.sortOrder,
        isPublished,
      });
      setToast('✓ 課程資訊已儲存並同步至前台！');
      router.refresh();
    });
  };

  const handleAddChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapterTitle.trim()) return;
    startTransition(async () => {
      await saveChapterAction({
        courseId: course.id,
        title: newChapterTitle.trim(),
        description: newChapterDesc.trim(),
        sortOrder: course.chapters.length + 1,
      });
      setNewChapterTitle('');
      setNewChapterDesc('');
      setToast('✓ 已新增章節');
      router.refresh();
    });
  };

  const handleDeleteChapter = (chapterId: string, chTitle: string) => {
    if (!window.confirm(`確定刪除章節「${chTitle}」及底下全部單元？`)) return;
    startTransition(async () => {
      await deleteChapterAction(chapterId, course.id);
      setToast(`已刪除章節「${chTitle}」`);
      router.refresh();
    });
  };

  const handleAddLesson = (chapterId: string, existingCount: number) => {
    if (!newLessonTitle.trim()) return;
    startTransition(async () => {
      const res = await saveLessonAction({
        courseId: course.id,
        chapterId,
        slug: slugify(newLessonTitle),
        title: newLessonTitle.trim(),
        contentMd: `## ${newLessonTitle.trim()}\n\n請在此輸入本單元教學內容，支援 **Markdown** 與 LaTeX 公式（例如：$ROE = \\frac{\\text{稅後淨利}}{\\text{股東權益}}$）。`,
        simulatorType: 'none',
        simulatorConfig: null,
        estimatedMinutes: 10,
        sortOrder: existingCount + 1,
        isPublished: true,
      });
      setAddingLessonChapterId(null);
      setNewLessonTitle('');
      setToast(`✓ 已新增單元「${res.data.title}」`);
      router.refresh();
    });
  };

  const handleDeleteLesson = (lessonId: string, lTitle: string) => {
    if (!window.confirm(`確定刪除單元「${lTitle}」及其測驗題目？`)) return;
    startTransition(async () => {
      await deleteLessonAction(lessonId, course.id);
      setToast(`已刪除單元「${lTitle}」`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回課程列表
        </Link>
        <Link
          href={`/courses/${course.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:underline"
        >
          前台預覽課程頁 <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            關閉
          </button>
        </div>
      )}

      {/* Course Metadata Card */}
      <form
        onSubmit={handleSaveCourse}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-card"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-black text-slate-900 dark:text-white">
            課程基本資訊
          </h1>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-bold"
          >
            <Save className="h-3.5 w-3.5" />
            {isPending ? '儲存中...' : '儲存課程資訊'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">所屬領域</label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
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
            <label className="block text-xs font-bold mb-1">課程標題</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">網址代稱 (Slug)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">副標題</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">難度</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as CourseLevel)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="beginner">入門友善</option>
              <option value="intermediate">中階實戰</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">預估總分鐘數</label>
            <input
              type="number"
              min={5}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">課程簡介</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[260px]">
            <label className="block text-xs font-bold mb-1">封面圖片網址</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? '上傳中...' : '上傳圖片'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadCover(f);
                  }}
                />
              </label>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold pt-5">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded accent-brand-600"
            />
            公開上架課程
          </label>
        </div>
      </form>

      {/* Chapters & Lessons Management */}
      <div className="space-y-5">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          章節與單元大綱（點擊單元可進入 Markdown / LaTeX / 測驗編輯器）
        </h2>

        {course.chapters.map((chapter, idx) => (
          <div
            key={chapter.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card"
          >
            <div className="px-5 py-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-brand-600">
                  章節 {idx + 1}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {chapter.title}
                </h3>
                {chapter.description && (
                  <p className="text-xs text-slate-500 mt-0.5">{chapter.description}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAddingLessonChapterId(
                      addingLessonChapterId === chapter.id ? null : chapter.id
                    );
                    setNewLessonTitle('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold"
                >
                  <Plus className="h-3.5 w-3.5" /> 新增單元
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteChapter(chapter.id, chapter.title)}
                  className="rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 p-1.5 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {addingLessonChapterId === chapter.id && (
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="輸入新單元名稱，例如：現金流量表三大活動解析"
                  className="flex-1 min-w-[240px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleAddLesson(chapter.id, chapter.lessons.length)}
                  className="rounded-xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold"
                >
                  建立單元
                </button>
              </div>
            )}

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {chapter.lessons.length === 0 ? (
                <p className="px-5 py-4 text-xs text-slate-400">
                  此章節尚無單元，請點右上角「新增單元」。
                </p>
              ) : (
                chapter.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                        <span className="font-mono">/{lesson.slug}</span>
                        {lesson.simulatorType !== 'none' && (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                            <SlidersHorizontal className="h-3 w-3" />
                            {lesson.simulatorType}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-brand-600 font-semibold">
                          <HelpCircle className="h-3 w-3" />
                          {lesson.questionCount} 題測驗
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/lessons/${lesson.id}?courseId=${course.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white px-3.5 py-1.5 text-xs font-bold"
                      >
                        <FileEdit className="h-3.5 w-3.5" />
                        編輯內容 / 模擬器 / 測驗
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                        className="rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 p-1.5 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}

        {/* Add Chapter Box */}
        <form
          onSubmit={handleAddChapter}
          className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-5 space-y-3"
        >
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            新增章節
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newChapterTitle}
              onChange={(e) => setNewChapterTitle(e.target.value)}
              placeholder="章節標題（例如：第二章：進階案例演練）"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={newChapterDesc}
              onChange={(e) => setNewChapterDesc(e.target.value)}
              placeholder="章節簡短說明（選填）"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            新增章節至本課程
          </button>
        </form>
      </div>
    </div>
  );
}
