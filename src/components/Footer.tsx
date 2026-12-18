import Link from 'next/link';
import { TrendingUp } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-brand-500 to-emerald-500 flex items-center justify-center text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white">
              商研所 BizCraft
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-md">
            專為初學者到中階學習者打造的商業、金融、財務與職場技能互動教學平台。透過視覺化模擬器與即時批改測驗，把抽象理論變成實戰能力。
          </p>
        </div>

        <div className="flex flex-wrap gap-5 text-sm font-medium text-slate-600 dark:text-slate-400">
          <Link href="/explore" className="hover:text-brand-600 dark:hover:text-brand-400">
            全部課程
          </Link>
          <Link href="/dashboard" className="hover:text-brand-600 dark:hover:text-brand-400">
            學習儀表板
          </Link>
          <Link href="/dashboard/mistakes" className="hover:text-brand-600 dark:hover:text-brand-400">
            錯題複習本
          </Link>
          <Link href="/admin" className="hover:text-brand-600 dark:hover:text-brand-400">
            管理後台
          </Link>
        </div>
      </div>
    </footer>
  );
}
