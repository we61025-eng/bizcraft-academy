import Link from 'next/link';
import { ShieldAlert, ShieldCheck, ArrowLeft, LogIn } from 'lucide-react';
import { getCurrentUser, isDemoMode } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const demoMode = isDemoMode();

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 shadow-card">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            需要管理員權限才能進入 CMS 後台
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            {demoMode
              ? '目前處於示範模式：你可以前往登入頁，點擊「一鍵以示範管理員登入」即可完整體驗 5 層課程後台與即時上架功能。'
              : '請使用已設定於 ADMIN_EMAILS（或資料庫 role = admin）的管理員帳號登入。'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth/login?next=/admin"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-bold"
            >
              <LogIn className="h-4 w-4" />
              前往管理員登入
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              返回首頁
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200/80 dark:border-brand-800/70 bg-brand-50/50 dark:bg-brand-950/30 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
            商研所 CMS 管理後台
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            · 修改後立即同步前台，無需重新部署
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <Link
            href="/admin"
            className="text-brand-700 dark:text-brand-300 hover:underline"
          >
            後台總覽
          </Link>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-brand-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 檢視前台課程
          </Link>
        </div>
      </div>

      {children}
    </div>
  );
}
