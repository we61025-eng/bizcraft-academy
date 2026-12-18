import { redirect } from 'next/navigation';
import { TrendingUp } from 'lucide-react';
import { getCurrentUser, isDemoMode } from '@/lib/auth';
import { AuthForm } from '@/components/AuthForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (user) {
    redirect(params.next && params.next.startsWith('/') ? params.next : '/dashboard');
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-9 shadow-card">
        <div className="text-center mb-7">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center text-white mb-4 shadow-sm">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            登入 商研所 BizCraft
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            免費保存學習進度、收藏課程、歷史測驗成績與錯題複習本
          </p>
        </div>

        <AuthForm
          demoMode={isDemoMode()}
          nextPath={params.next && params.next.startsWith('/') ? params.next : '/dashboard'}
        />
      </div>
    </div>
  );
}
