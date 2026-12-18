import Link from 'next/link';
import { ArrowLeft, LogIn } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getUserMistakes } from '@/lib/repository';
import { MistakeNotebookClient } from '@/components/MistakeNotebookClient';

export const dynamic = 'force-dynamic';

export default async function MistakesPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 shadow-card">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            登入以使用個人錯題複習本
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            系統會自動收集你在各課程測驗答錯的題目，並追蹤你的重做掌握狀態。
          </p>
          <Link
            href="/auth/login?next=/dashboard/mistakes"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 text-white px-6 py-3 text-sm font-bold"
          >
            <LogIn className="h-4 w-4" />
            立即免費登入
          </Link>
        </div>
      </div>
    );
  }

  const mistakes = await getUserMistakes(user.id);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        返回學習儀表板
      </Link>

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
          精準補強弱點
        </p>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
          個人錯題複習本
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          重新挑戰先前答錯的題目，答對後系統會自動標記為「已掌握」。
        </p>
      </div>

      <MistakeNotebookClient initialMistakes={mistakes} />
    </div>
  );
}
