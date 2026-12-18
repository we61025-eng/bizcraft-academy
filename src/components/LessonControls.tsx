'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Circle, Bookmark } from 'lucide-react';
import {
  toggleBookmarkAction,
  toggleLessonCompleteAction,
} from '@/app/actions';

interface LessonControlsProps {
  lessonId: string;
  courseId: string;
  lessonPath: string;
  initialCompleted: boolean;
  initialBookmarked: boolean;
  isLoggedIn: boolean;
}

export function LessonControls({
  lessonId,
  courseId,
  lessonPath,
  initialCompleted,
  initialBookmarked,
  isLoggedIn,
}: LessonControlsProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [isPending, startTransition] = useTransition();

  const handleToggleComplete = () => {
    if (!isLoggedIn) {
      router.push(`/auth/login?next=${encodeURIComponent(lessonPath)}`);
      return;
    }
    const nextState = !completed;
    setCompleted(nextState);
    startTransition(async () => {
      const res = await toggleLessonCompleteAction(lessonId, nextState, lessonPath);
      if (!res.ok) setCompleted(!nextState);
    });
  };

  const handleToggleBookmark = () => {
    if (!isLoggedIn) {
      router.push(`/auth/login?next=${encodeURIComponent(lessonPath)}`);
      return;
    }
    const nextState = !bookmarked;
    setBookmarked(nextState);
    startTransition(async () => {
      const res = await toggleBookmarkAction(
        { courseId, lessonId },
        lessonPath
      );
      if (!res.ok) setBookmarked(!nextState);
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggleComplete}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold border-2 transition ${
          completed
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-brand-400'
        }`}
      >
        {completed ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        ) : (
          <Circle className="h-4 w-4 text-slate-400" />
        )}
        {completed ? '已完成本單元' : '標記為已完成'}
      </button>

      <button
        type="button"
        disabled={isPending}
        onClick={handleToggleBookmark}
        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold border transition ${
          bookmarked
            ? 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-amber-300'
        }`}
      >
        <Bookmark
          className={`h-4 w-4 ${bookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
        />
        {bookmarked ? '已收藏單元' : '收藏'}
      </button>
    </div>
  );
}
