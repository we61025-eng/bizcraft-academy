'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  History,
  Send,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { submitQuizAttemptAction } from '@/app/actions';
import { formatDateTime } from '@/lib/utils';
import type { Question, QuizAttempt, QuestionType } from '@/lib/types';
import type { QuizGradeSummary, UserAnswerValue } from '@/lib/quiz-grader';

interface QuizRunnerProps {
  lessonId: string;
  lessonPath: string;
  questions: Question[];
  initialAttempts: QuizAttempt[];
  isLoggedIn: boolean;
}

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: '單選題',
  multi_choice: '多選題',
  true_false: '是非題',
  fill_blank: '填空題',
  numeric: '數值計算題',
};

export function QuizRunner({
  lessonId,
  lessonPath,
  questions,
  initialAttempts,
  isLoggedIn,
}: QuizRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, UserAnswerValue>>({});
  const [summary, setSummary] = useState<QuizGradeSummary | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>(initialAttempts);
  const [showHistory, setShowHistory] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (questions.length === 0) return null;

  const setAnswer = (questionId: string, value: UserAnswerValue) => {
    if (summary) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleMultiOption = (questionId: string, optionId: string) => {
    if (summary) return;
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId])
        ? [...(prev[questionId] as string[])]
        : [];
      const next = current.includes(optionId)
        ? current.filter((x) => x !== optionId)
        : [...current, optionId];
      return { ...prev, [questionId]: next };
    });
  };

  const handleSubmit = () => {
    startTransition(async () => {
      const res = await submitQuizAttemptAction(lessonId, answers, lessonPath);
      if (res.ok) {
        setSummary(res.summary);
        if (res.attempt) {
          setAttempts((prev) => [res.attempt!, ...prev]);
        }
      }
    });
  };

  const handleRetry = () => {
    setAnswers({});
    setSummary(null);
  };

  const resultMap = new Map(
    summary?.results.map((r) => [r.questionId, r]) ?? []
  );

  const answeredCount = questions.filter((q) => {
    const v = answers[q.id];
    if (v === undefined || v === null || v === '') return false;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  }).length;

  return (
    <section
      id="lesson-quiz"
      className="mt-10 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-card"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 dark:bg-brand-950 px-3 py-1 text-xs font-bold text-brand-700 dark:text-brand-300 mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            隨堂實戰測驗 · 共 {questions.length} 題
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            即時批改與解析
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {attempts.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <History className="h-4 w-4 text-brand-500" />
              歷史作答 ({attempts.length})
            </button>
          )}
          {summary && (
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-semibold transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              再挑戰一次
            </button>
          )}
        </div>
      </div>

      {/* Attempt History Drawer */}
      {showHistory && attempts.length > 0 && (
        <div className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 animate-fade-up">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
            <History className="h-4 w-4 text-brand-500" />
            本單元歷史每次作答紀錄
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {attempts.map((att, idx) => (
              <div
                key={att.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-400">
                    #{attempts.length - idx}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {formatDateTime(att.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-600 dark:text-slate-300">
                    答對 {att.correctCount} / {att.totalCount} 題
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-extrabold ${
                      att.score >= 80
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : att.score >= 60
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {att.score} 分
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Score Banner */}
      {summary && (
        <div
          className={`mt-6 rounded-2xl p-5 border-2 animate-pop-in ${
            summary.score >= 80
              ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-800 dark:bg-emerald-950/40'
              : summary.score >= 60
              ? 'border-amber-300 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/40'
              : 'border-rose-300 bg-rose-50/80 dark:border-rose-800 dark:bg-rose-950/40'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                本次測驗結果
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-4xl font-black text-slate-900 dark:text-white">
                  {summary.score}
                  <span className="text-lg font-bold ml-1">分</span>
                </span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  答對 {summary.correctCount} / {summary.totalCount} 題
                </span>
              </div>
            </div>

            <div className="text-xs">
              {isLoggedIn ? (
                <div className="space-y-1 text-right">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                    ✓ 已自動保存至歷史作答紀錄
                  </p>
                  {summary.correctCount < summary.totalCount && (
                    <Link
                      href="/dashboard/mistakes"
                      className="inline-flex items-center gap-1 font-bold text-brand-600 dark:text-brand-400 underline"
                    >
                      答錯的 {summary.totalCount - summary.correctCount} 題已加入錯題本 →
                    </Link>
                  )}
                </div>
              ) : (
                <Link
                  href={`/auth/login?next=${encodeURIComponent(lessonPath)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 font-semibold shadow-sm transition"
                >
                  <LogIn className="h-4 w-4" />
                  登入以保存成績與錯題本
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="mt-6 space-y-6">
        {questions.map((q, index) => {
          const graded = resultMap.get(q.id);
          const currentVal = answers[q.id];

          return (
            <div
              key={q.id}
              className={`rounded-2xl border p-5 transition ${
                graded
                  ? graded.isCorrect
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/20'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold">
                    {index + 1}
                  </span>
                  <span className="rounded-full bg-slate-200/80 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {QUESTION_TYPE_LABELS[q.type]}
                  </span>
                </div>
                {graded && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-bold ${
                      graded.isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {graded.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> 答對
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" /> 答錯
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Prompt */}
              <MarkdownRenderer
                content={q.promptMd}
                className="prose-p:my-1 prose-p:text-base prose-p:font-medium prose-p:text-slate-900 dark:prose-p:text-slate-100 mb-4"
              />

              {/* Question Inputs by Type */}
              {q.type === 'single_choice' && q.options && (
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = currentVal === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(summary)}
                        onClick={() => setAnswer(q.id, opt.id)}
                        className={`w-full text-left flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm font-medium transition ${
                          selected
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-900 dark:text-brand-100'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-brand-300 dark:hover:border-brand-700'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-[11px] font-bold shrink-0 ${
                            selected
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {opt.id.toUpperCase()}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'multi_choice' && q.options && (
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const arr = Array.isArray(currentVal) ? currentVal : [];
                    const selected = arr.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(summary)}
                        onClick={() => toggleMultiOption(q.id, opt.id)}
                        className={`w-full text-left flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm font-medium transition ${
                          selected
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-900 dark:text-brand-100'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-brand-300 dark:hover:border-brand-700'
                        }`}
                      >
                        <span
                          className={`h-5 w-5 rounded-md border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                            selected
                              ? 'border-brand-600 bg-brand-600 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {selected ? '✓' : ''}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'true_false' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: true, label: '⭕ 正確（是）' },
                    { value: false, label: '❌ 錯誤（否）' },
                  ].map((item) => {
                    const selected = currentVal === item.value;
                    return (
                      <button
                        key={String(item.value)}
                        type="button"
                        disabled={Boolean(summary)}
                        onClick={() => setAnswer(q.id, item.value)}
                        className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
                          selected
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60 text-brand-900 dark:text-brand-100'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-brand-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'fill_blank' && (
                <input
                  type="text"
                  disabled={Boolean(summary)}
                  value={typeof currentVal === 'string' ? currentVal : ''}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  placeholder="請輸入答案..."
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none transition"
                />
              )}

              {q.type === 'numeric' && (
                <div className="flex items-center gap-2 max-w-sm">
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={Boolean(summary)}
                    value={
                      currentVal !== undefined && currentVal !== null
                        ? String(currentVal)
                        : ''
                    }
                    onChange={(e) => setAnswer(q.id, e.target.value)}
                    placeholder="輸入計算數值..."
                    className="flex-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:border-brand-500 focus:outline-none transition"
                  />
                  {q.numericUnit && (
                    <span className="rounded-xl bg-slate-200/80 dark:bg-slate-800 px-3.5 py-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                      {q.numericUnit}
                    </span>
                  )}
                </div>
              )}

              {/* Explanation Reveal */}
              {graded && (
                <div className="mt-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 animate-fade-up">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-2">
                    <span className="text-slate-500 dark:text-slate-400">標準答案：</span>
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {graded.formattedCorrectAnswer}
                    </span>
                  </div>
                  {q.explanationMd && (
                    <div className="text-sm border-t border-slate-100 dark:border-slate-800 pt-2.5 mt-2">
                      <p className="text-xs font-bold text-brand-600 dark:text-brand-400 mb-1">
                        詳解說明
                      </p>
                      <MarkdownRenderer
                        content={q.explanationMd}
                        className="prose-p:my-1 prose-p:text-sm"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!summary && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-brand-500" />
            已作答 {answeredCount} / {questions.length} 題
          </p>
          <button
            type="button"
            disabled={isPending || answeredCount === 0}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white px-6 py-3 text-sm font-bold shadow-interactive active:translate-y-0.5 transition"
          >
            <Send className="h-4 w-4" />
            {isPending ? '批改中...' : '提交測驗並立即批改'}
          </button>
        </div>
      )}
    </section>
  );
}
