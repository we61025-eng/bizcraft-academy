'use client';

import { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { RotateCcw, TrendingUp, Sparkles } from 'lucide-react';
import { calculateCompoundInterest } from '@/lib/simulators-math';
import { formatCurrency, formatPercent } from '@/lib/utils';
import type { CompoundInterestConfig } from '@/lib/types';

interface Props {
  config?: Partial<CompoundInterestConfig> | null;
}

const DEFAULT_CONFIG: CompoundInterestConfig = {
  title: '複利與定期定額投資模擬器',
  description: '調整本金、每月投入、報酬率與年期，即時觀察複利雪球效應。',
  initialPrincipal: 100000,
  monthlyContribution: 10000,
  annualRate: 7,
  years: 20,
};

export function CompoundInterestSimulator({ config }: Props) {
  const defaults: CompoundInterestConfig = {
    ...DEFAULT_CONFIG,
    ...(config ?? {}),
  };

  const [initialPrincipal, setInitialPrincipal] = useState(defaults.initialPrincipal);
  const [monthlyContribution, setMonthlyContribution] = useState(defaults.monthlyContribution);
  const [annualRate, setAnnualRate] = useState(defaults.annualRate);
  const [years, setYears] = useState(defaults.years);

  const result = useMemo(
    () =>
      calculateCompoundInterest({
        initialPrincipal,
        monthlyContribution,
        annualRate,
        years,
      }),
    [initialPrincipal, monthlyContribution, annualRate, years]
  );

  const handleReset = () => {
    setInitialPrincipal(defaults.initialPrincipal);
    setMonthlyContribution(defaults.monthlyContribution);
    setAnnualRate(defaults.annualRate);
    setYears(defaults.years);
  };

  return (
    <section className="my-8 rounded-2xl border-2 border-brand-200/80 dark:border-brand-800/70 bg-gradient-to-br from-white via-brand-50/30 to-emerald-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-brand-950/30 p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
            <TrendingUp className="h-3.5 w-3.5" />
            互動模擬器 · 複利投資
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {defaults.title}
          </h3>
          {defaults.description && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {defaults.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          重設預設值
        </button>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        <SliderControl
          label="期初本金"
          valueDisplay={formatCurrency(initialPrincipal)}
          value={initialPrincipal}
          min={0}
          max={2000000}
          step={10000}
          onChange={setInitialPrincipal}
        />
        <SliderControl
          label="每月定期定額投入"
          valueDisplay={formatCurrency(monthlyContribution)}
          value={monthlyContribution}
          min={0}
          max={100000}
          step={1000}
          onChange={setMonthlyContribution}
        />
        <SliderControl
          label="預期年化報酬率"
          valueDisplay={`${annualRate.toFixed(1)}%`}
          value={annualRate}
          min={0}
          max={20}
          step={0.5}
          onChange={setAnnualRate}
        />
        <SliderControl
          label="投資年期"
          valueDisplay={`${years} 年`}
          value={years}
          min={1}
          max={45}
          step={1}
          onChange={setYears}
        />
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">期末總資產</p>
          <p className="text-lg sm:text-xl font-extrabold text-brand-600 dark:text-brand-400 mt-1">
            {formatCurrency(result.finalBalance)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">累積投入本金</p>
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
            {formatCurrency(result.totalContributed)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">複利創造收益</p>
          <p className="text-lg sm:text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            +{formatCurrency(result.totalInterest)}
          </p>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">累積報酬率 / 72法則</p>
          <p className="text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            +{formatPercent(result.totalReturnPct, 0)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" />
            {result.ruleOf72Years
              ? `約 ${result.ruleOf72Years} 年資產翻倍`
              : '報酬率 0% 不會翻倍'}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span>資產成長曲線（投入本金 vs. 複利收益）</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              投入本金
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              複利收益
            </span>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={result.yearlySeries}
              margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id="principalFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.08} />
                </linearGradient>
                <linearGradient id="interestFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.12} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                tickFormatter={(v) =>
                  v >= 10000 ? `${Math.round(v / 10000)}萬` : `${v}`
                }
                width={58}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgba(148,163,184,0.3)',
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  color: '#f8fafc',
                  fontSize: 12,
                }}
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'principal' ? '累積本金' : '複利收益',
                ]}
              />
              <Area
                type="monotone"
                dataKey="principal"
                stackId="1"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#principalFill)"
              />
              <Area
                type="monotone"
                dataKey="interest"
                stackId="1"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#interestFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function SliderControl({
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 p-3.5">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
        </label>
        <span className="text-sm font-bold text-brand-600 dark:text-brand-400 tabular-nums">
          {valueDisplay}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand-600 cursor-pointer"
      />
    </div>
  );
}
