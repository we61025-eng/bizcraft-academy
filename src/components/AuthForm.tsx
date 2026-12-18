'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Sparkles, ShieldCheck, User } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { demoSignInAction } from '@/app/actions';

interface AuthFormProps {
  demoMode: boolean;
  nextPath: string;
}

export function AuthForm({ demoMode, nextPath }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const handleGoogleLogin = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    setMessage(null);
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
      nextPath
    )}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) {
      setMessage({ type: 'error', text: error.message });
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    setMessage(null);

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({ type: 'error', text: `登入失敗：${error.message}` });
        setLoading(false);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName || email.split('@')[0] },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });
      if (error) {
        setMessage({ type: 'error', text: `註冊失敗：${error.message}` });
        setLoading(false);
        return;
      }
      setMessage({
        type: 'success',
        text: '註冊成功！若專案有啟用信箱驗證，請至信箱點擊驗證連結，或直接登入。',
      });
      setLoading(false);
    }
  };

  if (demoMode) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 p-4 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
          <p className="font-bold flex items-center gap-1.5 mb-1">
            <Sparkles className="h-4 w-4 text-amber-500" />
            目前為本機示範模式（尚未設定 Supabase 金鑰）
          </p>
          <p>
            你可以直接使用下方一鍵登入體驗
            <strong>進度追蹤、收藏、測驗歷史、錯題複習本</strong>與
            <strong>管理後台 <code>/admin</code></strong>。未來在{' '}
            <code>.env.local</code> 或 Vercel 填入 Supabase
            金鑰後，此頁會自動切換為正式 <strong>Google OAuth + Email 登入</strong>。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <form action={demoSignInAction}>
            <input type="hidden" name="role" value="admin" />
            <input type="hidden" name="next" value={nextPath} />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white py-3.5 px-4 text-sm font-bold shadow-interactive transition"
            >
              <ShieldCheck className="h-4 w-4" />
              一鍵以「示範管理員」登入（可體驗 /admin 後台）
            </button>
          </form>

          <form action={demoSignInAction}>
            <input type="hidden" name="role" value="student" />
            <input type="hidden" name="next" value={nextPath} />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-400 text-slate-800 dark:text-slate-100 py-3 px-4 text-sm font-bold transition"
            >
              <User className="h-4 w-4 text-emerald-500" />
              一鍵以「一般學員」登入
            </button>
          </form>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          <span className="mx-3 text-xs text-slate-400">或輸入任意 Email 體驗</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        </div>

        <form action={demoSignInAction} className="space-y-3">
          <input type="hidden" name="role" value="custom" />
          <input type="hidden" name="next" value={nextPath} />
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="email"
              name="email"
              required
              placeholder="name@example.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2.5 text-sm font-bold hover:opacity-90 transition"
          >
            使用 Email 快速進入
          </button>
        </form>
      </div>
    );
  }

  // Production Supabase Google + Email Auth UI
  return (
    <div className="space-y-5">
      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 py-3 px-4 text-sm font-bold text-slate-800 dark:text-white transition"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
          />
        </svg>
        使用 Google 帳號繼續
      </button>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
        <span className="mx-3 text-xs text-slate-400">或使用 Email</span>
        <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      </div>

      <div className="grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            mode === 'login'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500'
          }`}
        >
          Email 登入
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            mode === 'signup'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
              : 'text-slate-500'
          }`}
        >
          免費註冊帳號
        </button>
      </div>

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold ${
            message.type === 'error'
              ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleEmailAuth} className="space-y-3.5">
        {mode === 'signup' && (
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              顯示名稱
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="例如：王小明"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
            Email 信箱
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
            密碼（至少 6 碼）
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white py-3 text-sm font-bold shadow-interactive transition"
        >
          {loading ? '處理中...' : mode === 'login' ? '登入學習帳號' : '立即免費註冊'}
        </button>
      </form>
    </div>
  );
}
