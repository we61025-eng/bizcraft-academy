'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  RotateCw,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { practiceMistakeAction } from '@/app/actions';
import type { EnrichedMistake } from '@/lib/types';
import type { GradedQuestionResult, UserAnswerValue } from '@/lib/quiz-grader';

export function MistakeNotebookClient({
  initialMistakes,
}: {
  initialMistakes: EnrichedMistake[];
}) {
  const [mistakes, setMistakes] = useState<EnrichedMistake[]>(initialMistakes);
  const [filterMode, setFilterMode] = useState<'unmastered' | 'all'>('unmastered');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [answers, setAnswers] = useState<Record<string, UserAnswerValue>>({});
  const [feedback, setFeedback] = useState<Record<string, GradedQuestionResult>>({});
  const [isPending, startTransition] = useTransition();

  const domains = Array.from(
    new Map(mistakes.map((m) => [m.domainId, m.domainTitle])).entries()
  );

  const visible = mistakes.filter((m) => {
    if (filterMode === 'unmastered' && m.isMastered && !feedback[m.questionId]) {
      return false;
    }
    if (selectedDomain !== 'all' && m.domainId !== selectedDomain) return false;
    return true;
  });

  const handlePracticeSubmit = (item: EnrichedMistake) => {
    const val = answers[item.questionId];
    startTransition(async () => {
      const res = await practiceMistakeAction(item.lessonId, item.questionId, val);
      if (res.ok) {
        setFeedback((prev) => ({ ...prev, [item.questionId]: res.graded }));
        setMistakes((prev) =>
          prev.map((m) =>
            m.questionId === item.questionId
              ? {
                  ...m,
                  isMastered: res.graded.isCorrect,
                  wrongCount: res.graded.isCorrect ? m.wrongCount : m.wrongCount + 1,
                }
              : m
          )
        );
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('unmastered')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filterMode === 'unmastered'
                ? 'bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            尚未掌握（{mistakes.filter((m) => !m.isMastered).length}）
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filterMode === 'all'
                ? 'bg-brand-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            全部歷史錯題（{mistakes.length}）
          </button>
        </div>

        {domains.length > 0 && (
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <option value="all">全部領域</option>
            {domains.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Empty State */}
      {visible.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center">
          <Sparkles className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
          <p className="text-base font-extrabold text-slate-900 dark:text-white">
            {mistakes.length === 0
              ? '目前還沒有錯題紀錄！'
              : '太棒了，這個篩選條件下的錯題都已經掌握！'}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            當你在任何單元測驗答錯題目時，系統會自動收錄到這裡供你針對性複習。
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex items-center rounded-xl bg-brand-600 text-white px-5 py-2.5 text-xs font-bold"
          >
            前往課程挑戰測驗
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {visible.map((item) => {
            const q = item.question;
            const currentVal = answers[q.id];
            const graded = feedback[q.id];

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand-50 dark:bg-brand-950 text-brand-700 dark:text-brand-300 px-2.5 py-0.5 font-bold">
                      {item.domainTitle}
                    </span>
                    <span className="text-slate-500">
                      {item.courseTitle} · {item.lessonTitle}
                    </span>
                    <span className="rounded-full bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 px-2 py-0.5 font-bold">
                      錯 {item.wrongCount} 次
                    </span>
                    {item.isMastered && (
                      <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 font-bold">
                        ✓ 已掌握
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/learn/${item.courseSlug}/${item.lessonSlug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    回原單元複習 <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                <MarkdownRenderer
                  content={q.promptMd}
                  className="prose-p:my-1 prose-p:font-semibold mb-4"
                />

                {/* Inline Answer Controls */}
                {q.type === 'single_choice' && q.options && (
                  <div className="space-y-2 mb-4">
                    {q.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                        }
                        className={`w-full text-left rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition ${
                          currentVal === opt.id
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60'
                            : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'
                        }`}
                      >
                        <strong className="mr-2">{opt.id.toUpperCase()}.</strong>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {q.type === 'multi_choice' && q.options && (
                  <div className="space-y-2 mb-4">
                    {q.options.map((opt) => {
                      const arr = Array.isArray(currentVal) ? currentVal : [];
                      const checked = arr.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            const next = checked
                              ? arr.filter((x) => x !== opt.id)
                              : [...arr, opt.id];
                            setAnswers((prev) => ({ ...prev, [q.id]: next }));
                          }}
                          className={`w-full text-left rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition ${
                            checked
                              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60'
                              : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'
                          }`}
                        >
                          <span className="mr-2">{checked ? '☑' : '☐'}</span>
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type === 'true_false' && (
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      { v: true, label: '⭕ 正確（是）' },
                      { v: false, label: '❌ 錯誤（否）' },
                    ].map((opt) => (
                      <button
                        key={String(opt.v)}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt.v }))
                        }
                        className={`rounded-xl border-2 py-2.5 text-sm font-bold ${
                          currentVal === opt.v
                            ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/60'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                {(q.type === 'fill_blank' || q.type === 'numeric') && (
                  <div className="flex items-center gap-2 max-w-sm mb-4">
                    <input
                      type="text"
                      value={currentVal ? String(currentVal) : ''}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder={q.type === 'numeric' ? '輸入計算數值...' : '輸入答案...'}
                      className="flex-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm font-semibold"
                    />
                    {q.numericUnit && (
                      <span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5 text-xs font-bold">
                        {q.numericUnit}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handlePracticeSubmit(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 text-xs font-bold transition"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    立即驗證重做答案
                  </button>
                </div>

                {graded && (
                  <div
                    className={`mt-4 rounded-xl p-4 border ${
                      graded.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
                        : 'border-rose-300 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/40'
                    }`}
                  >
                    <p
                      className={`text-xs font-extrabold flex items-center gap-1.5 mb-2 ${
                        graded.isCorrect
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {graded.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          答對了！已標記為「已掌握」
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4" />
                          還是答錯，標準答案：{graded.formattedCorrectAnswer}
                        </>
                      )}
                    </p>
                    {q.explanationMd && (
                      <MarkdownRenderer
                        content={q.explanationMd}
                        className="prose-p:my-1 prose-p:text-xs"
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
