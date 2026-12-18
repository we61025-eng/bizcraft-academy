'use client';

import { useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Save,
  Bold,
  Heading2,
  Quote,
  Table,
  Sigma,
  ImagePlus,
  Plus,
  Trash2,
  SlidersHorizontal,
  HelpCircle,
  Eye,
} from 'lucide-react';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { SimulatorRenderer } from '@/components/simulators/SimulatorRenderer';
import {
  deleteQuestionAction,
  saveLessonAction,
  saveQuestionAction,
} from '@/app/actions';
import { slugify } from '@/lib/utils';
import type {
  Lesson,
  Question,
  QuestionOption,
  QuestionType,
  SimulatorType,
} from '@/lib/types';

interface Props {
  lesson: Lesson;
  courseId: string;
  initialQuestions: Question[];
}

const SIMULATOR_PRESETS: Record<SimulatorType, Record<string, unknown> | null> = {
  none: null,
  compound_interest: {
    title: '複利與定期定額投資模擬器',
    description: '調整本金、每月投入、報酬率與年期觀察資產成長。',
    initialPrincipal: 100000,
    monthlyContribution: 10000,
    annualRate: 7,
    years: 20,
  },
  break_even: {
    title: '損益兩平與定價利潤模擬器',
    description: '調整固定成本、變動成本、售價與銷量即時計算兩平點。',
    fixedCost: 120000,
    variableCostPerUnit: 45,
    pricePerUnit: 145,
    expectedUnits: 1600,
  },
  financial_ratios: {
    title: '財務比率互動體檢器',
    description: '調整損益表與資產負債表數值觀察五大關鍵財務比率。',
    revenue: 1000,
    cogs: 580,
    netIncome: 150,
    currentAssets: 420,
    currentLiabilities: 200,
    totalAssets: 1200,
    equity: 750,
  },
};

const QUESTION_TYPE_OPTIONS: Array<{ value: QuestionType; label: string }> = [
  { value: 'single_choice', label: '單選題' },
  { value: 'multi_choice', label: '多選題' },
  { value: 'true_false', label: '是非題' },
  { value: 'fill_blank', label: '填空題' },
  { value: 'numeric', label: '數值計算題（支援容許誤差＋單位）' },
];

export function LessonStudioEditor({ lesson, courseId, initialQuestions }: Props) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  // Lesson fields
  const [title, setTitle] = useState(lesson.title);
  const [slug, setSlug] = useState(lesson.slug);
  const [estimatedMinutes, setEstimatedMinutes] = useState(lesson.estimatedMinutes);
  const [isPublished, setIsPublished] = useState(lesson.isPublished);
  const [contentMd, setContentMd] = useState(lesson.contentMd);
  const [simulatorType, setSimulatorType] = useState<SimulatorType>(lesson.simulatorType);
  const [simConfigText, setSimConfigText] = useState(
    lesson.simulatorConfig ? JSON.stringify(lesson.simulatorConfig, null, 2) : ''
  );
  const [showSimPreview, setShowSimPreview] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Question Builder fields
  const [showQForm, setShowQForm] = useState(false);
  const [editingQId, setEditingQId] = useState<string | undefined>(undefined);
  const [qType, setQType] = useState<QuestionType>('single_choice');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState<QuestionOption[]>([
    { id: 'a', label: '' },
    { id: 'b', label: '' },
    { id: 'c', label: '' },
    { id: 'd', label: '' },
  ]);
  const [qSingleCorrect, setQSingleCorrect] = useState('a');
  const [qMultiCorrect, setQMultiCorrect] = useState<string[]>(['a']);
  const [qTrueFalseCorrect, setQTrueFalseCorrect] = useState(true);
  const [qFillBlankAnswers, setQFillBlankAnswers] = useState('');
  const [qNumericAnswer, setQNumericAnswer] = useState('0');
  const [qNumericTolerance, setQNumericTolerance] = useState('0.1');
  const [qNumericUnit, setQNumericUnit] = useState('%');
  const [qExplanation, setQExplanation] = useState('');

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setContentMd((prev) => prev + '\n' + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = contentMd.slice(0, start) + snippet + contentMd.slice(end);
    setContentMd(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const handleUploadInlineImage = async (file: File) => {
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        insertSnippet(`\n![圖片說明](${data.url})\n`);
        setToast('✓ 插圖已上傳並插入 Markdown 內文！');
      } else {
        setToast(data.error || '圖片上傳失敗');
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const parseSimConfig = (): Record<string, unknown> | null => {
    if (simulatorType === 'none' || !simConfigText.trim()) return null;
    try {
      return JSON.parse(simConfigText) as Record<string, unknown>;
    } catch {
      return SIMULATOR_PRESETS[simulatorType];
    }
  };

  const handleSaveLesson = () => {
    let parsedConfig: Record<string, unknown> | null = null;
    if (simulatorType !== 'none' && simConfigText.trim()) {
      try {
        parsedConfig = JSON.parse(simConfigText);
      } catch {
        setToast('⚠️ 模擬器 JSON 設定格式有誤，請檢查括號與逗號！');
        return;
      }
    }

    startTransition(async () => {
      await saveLessonAction({
        id: lesson.id,
        courseId,
        chapterId: lesson.chapterId,
        slug: slug.trim() || slugify(title),
        title: title.trim(),
        contentMd,
        simulatorType,
        simulatorConfig: parsedConfig,
        estimatedMinutes: Number(estimatedMinutes) || 10,
        sortOrder: lesson.sortOrder,
        isPublished,
      });
      setToast('✓ 單元內容與模擬器設定已即時儲存並更新至前台！');
      router.refresh();
    });
  };

  const openNewQuestion = () => {
    setEditingQId(undefined);
    setQType('single_choice');
    setQPrompt('');
    setQOptions([
      { id: 'a', label: '' },
      { id: 'b', label: '' },
      { id: 'c', label: '' },
      { id: 'd', label: '' },
    ]);
    setQSingleCorrect('a');
    setQMultiCorrect(['a']);
    setQTrueFalseCorrect(true);
    setQFillBlankAnswers('');
    setQNumericAnswer('0');
    setQNumericTolerance('0.1');
    setQNumericUnit('%');
    setQExplanation('');
    setShowQForm(true);
  };

  const openEditQuestion = (q: Question) => {
    setEditingQId(q.id);
    setQType(q.type);
    setQPrompt(q.promptMd);
    setQOptions(
      q.options ?? [
        { id: 'a', label: '' },
        { id: 'b', label: '' },
        { id: 'c', label: '' },
        { id: 'd', label: '' },
      ]
    );
    if (q.type === 'single_choice') setQSingleCorrect(String(q.correctAnswer));
    if (q.type === 'multi_choice') {
      setQMultiCorrect(Array.isArray(q.correctAnswer) ? q.correctAnswer : []);
    }
    if (q.type === 'true_false') setQTrueFalseCorrect(Boolean(q.correctAnswer));
    if (q.type === 'fill_blank') {
      setQFillBlankAnswers(
        Array.isArray(q.correctAnswer)
          ? q.correctAnswer.join(', ')
          : String(q.correctAnswer)
      );
    }
    if (q.type === 'numeric') {
      setQNumericAnswer(String(q.correctAnswer));
      setQNumericTolerance(String(q.numericTolerance ?? 0.1));
      setQNumericUnit(q.numericUnit ?? '');
    }
    setQExplanation(q.explanationMd);
    setShowQForm(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qPrompt.trim()) return;

    let correctAnswer: Question['correctAnswer'] = '';
    let options: QuestionOption[] | null = null;
    let numericTolerance: number | null = null;
    let numericUnit: string | null = null;

    if (qType === 'single_choice') {
      options = qOptions.filter((o) => o.label.trim());
      correctAnswer = qSingleCorrect;
    } else if (qType === 'multi_choice') {
      options = qOptions.filter((o) => o.label.trim());
      correctAnswer = qMultiCorrect;
    } else if (qType === 'true_false') {
      correctAnswer = qTrueFalseCorrect;
    } else if (qType === 'fill_blank') {
      correctAnswer = qFillBlankAnswers
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (qType === 'numeric') {
      correctAnswer = Number(qNumericAnswer) || 0;
      numericTolerance = Number(qNumericTolerance) || 0;
      numericUnit = qNumericUnit.trim() || null;
    }

    startTransition(async () => {
      await saveQuestionAction({
        id: editingQId,
        lessonId: lesson.id,
        type: qType,
        promptMd: qPrompt.trim(),
        options,
        correctAnswer,
        numericTolerance,
        numericUnit,
        explanationMd: qExplanation.trim(),
        sortOrder: initialQuestions.length + 1,
      });
      setShowQForm(false);
      setToast('✓ 測驗題目已儲存！');
      router.refresh();
    });
  };

  const handleDeleteQuestion = (qId: string) => {
    if (!window.confirm('確定刪除此測驗題目？')) return;
    startTransition(async () => {
      await deleteQuestionAction(qId, lesson.id);
      setToast('已刪除題目');
      router.refresh();
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={courseId ? `/admin/courses/${courseId}` : '/admin'}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回課程大綱
        </Link>

        <button
          type="button"
          disabled={isPending}
          onClick={handleSaveLesson}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-bold shadow-interactive transition"
        >
          <Save className="h-4 w-4" />
          {isPending ? '儲存中...' : '儲存單元並即時發布'}
        </button>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            關閉
          </button>
        </div>
      )}

      {/* Lesson Meta */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 md:grid-cols-4 gap-4 shadow-card">
        <div className="md:col-span-2">
          <label className="block text-xs font-bold mb-1">單元標題</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold"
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
        <div className="flex items-end justify-between gap-3">
          <div className="flex-1">
            <label className="block text-xs font-bold mb-1">預估分鐘</label>
            <input
              type="number"
              min={1}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 text-xs font-bold pb-2.5">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="accent-brand-600"
            />
            發布
          </label>
        </div>
      </div>

      {/* Markdown + LaTeX Split Live Preview Editor */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-card">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <ToolbarBtn
              icon={<Heading2 className="h-3.5 w-3.5" />}
              label="標題"
              onClick={() => insertSnippet('\n## 小節標題\n')}
            />
            <ToolbarBtn
              icon={<Bold className="h-3.5 w-3.5" />}
              label="粗體"
              onClick={() => insertSnippet('**重點文字**')}
            />
            <ToolbarBtn
              icon={<Quote className="h-3.5 w-3.5" />}
              label="重點引文"
              onClick={() => insertSnippet('\n> **實務重點**：在此輸入說明\n')}
            />
            <ToolbarBtn
              icon={<Table className="h-3.5 w-3.5" />}
              label="表格"
              onClick={() =>
                insertSnippet(
                  '\n| 指標 | 公式 | 參考標準 |\n| --- | --- | --- |\n| 毛利率 | $(營收-成本)/營收$ | > 30% |\n'
                )
              }
            />
            <ToolbarBtn
              icon={<Sigma className="h-3.5 w-3.5" />}
              label="行內公式"
              onClick={() => insertSnippet('$FV = PV(1+r)^n$')}
            />
            <ToolbarBtn
              icon={<Sigma className="h-3.5 w-3.5" />}
              label="區塊公式"
              onClick={() =>
                insertSnippet(
                  '\n$$\\text{ROE} = \\frac{\\text{稅後淨利}}{\\text{股東權益}} \\times 100\\%$$\n'
                )
              }
            />
            <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer hover:border-brand-400">
              <ImagePlus className="h-3.5 w-3.5 text-brand-500" />
              {uploadingImg ? '上傳中...' : '插入圖片'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadInlineImage(f);
                }}
              />
            </label>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            左：Markdown + LaTeX 原始碼 ｜ 右：即時預覽
          </span>
        </div>

        {/* Split Panes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <textarea
            ref={textareaRef}
            value={contentMd}
            onChange={(e) => setContentMd(e.target.value)}
            rows={18}
            placeholder="輸入教學內文（支援 Markdown 與 $LaTeX$ 財務公式）..."
            className="w-full p-5 font-mono text-sm leading-relaxed bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none resize-y"
          />
          <div className="p-6 max-h-[520px] overflow-y-auto bg-slate-50/40 dark:bg-slate-900/40">
            <MarkdownRenderer content={contentMd} />
          </div>
        </div>
      </div>

      {/* Embedded Simulator Settings */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              內嵌商業／金融互動模擬器
            </h2>
          </div>
          {simulatorType !== 'none' && (
            <button
              type="button"
              onClick={() => setShowSimPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold"
            >
              <Eye className="h-3.5 w-3.5" />
              {showSimPreview ? '隱藏預覽' : '即時預覽模擬器'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">選擇模擬器模組</label>
            <select
              value={simulatorType}
              onChange={(e) => {
                const next = e.target.value as SimulatorType;
                setSimulatorType(next);
                const preset = SIMULATOR_PRESETS[next];
                setSimConfigText(preset ? JSON.stringify(preset, null, 2) : '');
              }}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
            >
              <option value="none">不掛載模擬器</option>
              <option value="compound_interest">A. 複利與定期定額投資模擬器</option>
              <option value="break_even">B. 損益兩平與定價利潤模擬器</option>
              <option value="financial_ratios">C. 財務比率互動體檢器</option>
            </select>
          </div>
          {simulatorType !== 'none' && (
            <div>
              <label className="block text-xs font-bold mb-1">
                預設商業情境參數（JSON 格式，可自訂標題與初始數值）
              </label>
              <textarea
                rows={5}
                value={simConfigText}
                onChange={(e) => setSimConfigText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs"
              />
            </div>
          )}
        </div>

        {showSimPreview && simulatorType !== 'none' && (
          <SimulatorRenderer type={simulatorType} config={parseSimConfig()} />
        )}
      </div>

      {/* 5-Type Quiz Questions Builder */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              隨堂測驗題庫（{initialQuestions.length} 題）
            </h2>
          </div>
          <button
            type="button"
            onClick={openNewQuestion}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" />
            新增測驗題目
          </button>
        </div>

        {showQForm && (
          <form
            onSubmit={handleSaveQuestion}
            className="rounded-2xl border-2 border-brand-200 dark:border-brand-800 bg-brand-50/30 dark:bg-brand-950/20 p-5 space-y-4"
          >
            <h3 className="text-base font-extrabold">
              {editingQId ? '編輯測驗題目' : '新增測驗題目'}
            </h3>

            <div>
              <label className="block text-xs font-bold mb-1">題型</label>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as QuestionType)}
                className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold"
              >
                {QUESTION_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                題目敘述（支援 Markdown 與 $LaTeX$ 公式）*
              </label>
              <textarea
                rows={3}
                required
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="例如：若毛利為 420 萬、營收為 1,000 萬，毛利率為多少 %？"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
              />
            </div>

            {/* Dynamic Answer Builder per Question Type */}
            {(qType === 'single_choice' || qType === 'multi_choice') && (
              <div className="space-y-2">
                <label className="block text-xs font-bold">
                  選項內容（勾選正確答案）
                </label>
                {qOptions.map((opt, idx) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    {qType === 'single_choice' ? (
                      <input
                        type="radio"
                        name="single_correct"
                        checked={qSingleCorrect === opt.id}
                        onChange={() => setQSingleCorrect(opt.id)}
                        className="accent-brand-600"
                      />
                    ) : (
                      <input
                        type="checkbox"
                        checked={qMultiCorrect.includes(opt.id)}
                        onChange={(e) => {
                          setQMultiCorrect((prev) =>
                            e.target.checked
                              ? [...prev, opt.id]
                              : prev.filter((x) => x !== opt.id)
                          );
                        }}
                        className="accent-brand-600"
                      />
                    )}
                    <span className="w-6 text-xs font-bold uppercase text-slate-500">
                      {opt.id}.
                    </span>
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => {
                        const next = [...qOptions];
                        next[idx] = { ...opt, label: e.target.value };
                        setQOptions(next);
                      }}
                      placeholder={`選項 ${opt.id.toUpperCase()} 內容`}
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {qType === 'true_false' && (
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 text-sm font-bold">
                  <input
                    type="radio"
                    checked={qTrueFalseCorrect === true}
                    onChange={() => setQTrueFalseCorrect(true)}
                  />
                  標準答案：正確（是）
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-bold">
                  <input
                    type="radio"
                    checked={qTrueFalseCorrect === false}
                    onChange={() => setQTrueFalseCorrect(false)}
                  />
                  標準答案：錯誤（否）
                </label>
              </div>
            )}

            {qType === 'fill_blank' && (
              <div>
                <label className="block text-xs font-bold mb-1">
                  可接受標準答案（多個答案請用逗號分隔，自動忽略大小寫與空白）
                </label>
                <input
                  type="text"
                  required
                  value={qFillBlankAnswers}
                  onChange={(e) => setQFillBlankAnswers(e.target.value)}
                  placeholder="例如：杜邦, 杜邦分析, DuPont"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            )}

            {qType === 'numeric' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">標準數值 *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={qNumericAnswer}
                    onChange={(e) => setQNumericAnswer(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">容許誤差（±）</label>
                  <input
                    type="number"
                    step="any"
                    min={0}
                    value={qNumericTolerance}
                    onChange={(e) => setQNumericTolerance(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">顯示單位</label>
                  <input
                    type="text"
                    value={qNumericUnit}
                    onChange={(e) => setQNumericUnit(e.target.value)}
                    placeholder="例如：%、元、倍"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold mb-1">
                詳解說明（支援 Markdown 與 $LaTeX$ 公式）
              </label>
              <textarea
                rows={2}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="輸入計算步驟與核心觀念解析..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQForm(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-brand-600 text-white px-5 py-2 text-xs font-bold"
              >
                儲存題目
              </button>
            </div>
          </form>
        )}

        {/* Existing Questions */}
        <div className="space-y-3">
          {initialQuestions.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              本單元尚無測驗題目，請點右上角「新增測驗題目」。
            </p>
          ) : (
            initialQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-extrabold text-brand-600">
                      Q{idx + 1}
                    </span>
                    <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold">
                      {q.type}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                    {q.promptMd}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditQuestion(q)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold hover:border-brand-400"
                  >
                    編輯
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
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
    </div>
  );
}

function ToolbarBtn({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand-400 transition"
    >
      {icon}
      {label}
    </button>
  );
}
