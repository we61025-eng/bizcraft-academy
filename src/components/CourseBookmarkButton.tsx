'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark } from 'lucide-react';
import { toggleBookmarkAction } from '@/app/actions';

export function CourseBookmarkButton({
  courseId,
  coursePath,
  initialBookmarked,
  isLoggedIn,
}: {
  courseId: string;
  coursePath: string;
  initialBookmarked: boolean;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    if (!isLoggedIn) {
      router.push(`/auth/login?next=${encodeURIComponent(coursePath)}`);
      return;
    }
    const next = !bookmarked;
    setBookmarked(next);
    startTransition(async () => {
      const res = await toggleBookmarkAction(
        { courseId, lessonId: null },
        coursePath
      );
      if (!res.ok) setBookmarked(!next);
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${
        bookmarked
          ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-300'
      }`}
    >
      <Bookmark
        className={`h-4 w-4 ${bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
      />
      {bookmarked ? '已收藏課程' : '收藏課程'}
    </button>
  );
}
