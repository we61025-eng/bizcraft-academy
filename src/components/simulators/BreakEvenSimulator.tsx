'use client';

import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { RotateCcw, Scale, AlertTriangle } from 'lucide-react';
import { calculateBreakEven } from '@/lib/simulators-math';
import { formatCurrency, formatPercent } from '@/lib/utils';
import type { BreakEvenConfig } from '@/lib/types';

interface Props {
  config?: Partial<BreakEvenConfig> | null;
}

const DEFAULT_CONFIG: BreakEvenConfig = {
  title: '損益兩平與定價利潤模擬器',
  description: '調整固定成本、變動成本、商品售價與月銷量，即時算出損益兩平點與預期獲利。',
  fixedCost: 120000,
  variableCostPerUnit: 45,
  pricePerUnit: 145,
  expectedUnits: 1600,
};

export function BreakEvenSimulator({ config }: Props) {
  const defaults: BreakEvenConfig = {
    ...DEFAULT_CONFIG,
    ...(config ?? {}),
  };

  const [fixedCost, setFixedCost] = useState(defaults.fixedCost);
  const [variableCostPerUnit, setVariableCostPerUnit] = useState(
    defaults.variableCostPerUnit
  );
  const [pricePerUnit, setPricePerUnit] = useState(defaults.pricePerUnit);
  const [expectedUnits, setExpectedUnits] = useState(defaults.expectedUnits);

  const result = useMemo(
    () =>
      calculateBreakEven({
        fixedCost,
        variableCostPerUnit,
        pricePerUnit,
        expectedUnits,
      }),
    [fixedCost, variableCostPerUnit, pricePerUnit, expectedUnits]
  );

  const handleReset = () => {
    setFixedCost(defaults.fixedCost);
    setVariableCostPerUnit(defaults.variableCostPerUnit);
    setPricePerUnit(defaults.pricePerUnit);
    setExpectedUnits(defaults.expectedUnits);
  };

  const isProfitable = result.currentProfit >= 0;

  return (
    <section className="my-8 rounded-2xl border-2 border-indigo-200/80 dark:border-indigo-800/70 bg-gradient-to-br from-white via-indigo-50/30 to-sky-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 dark:bg-indigo-950/80 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-2">
            <Scale className="h-3.5 w-3.5" />
            互動模擬器 · 定價與成本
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

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <RangeCard
          label="每月固定成本 (FC)"
          display={formatCurrency(fixedCost)}
          value={fixedCost}
          min={10000}
          max={1000000}
          step={10000}
          onChange={setFixedCost}
        />
        <RangeCard
          label="單位變動成本 (VC)"
          display={formatCurrency(variableCostPerUnit)}
          value={variableCostPerUnit}
          min={5}
          max={1000}
          step={5}
          onChange={setVariableCostPerUnit}
        />
        <RangeCard
          label="商品單價 (P)"
          display={formatCurrency(pricePerUnit)}
          value={pricePerUnit}
          min={10}
          max={1500}
          step={5}
          onChange={setPricePerUnit}
        />
        <RangeCard
          label="預估月銷量 (Q)"
          display={`${expectedUnits.toLocaleString('zh-TW')} 單位`}
          value={expectedUnits}
          min={0}
          max={5000}
          step={50}
          onChange={setExpectedUnits}
        />
      </div>

      {result.breakEvenUnits === null && (
        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            商品售價（{formatCurrency(pricePerUnit)}）低於或等於單位變動成本（
            {formatCurrency(variableCostPerUnit)}），每賣一件都無法產生正向邊際貢獻，永遠無法達到損益兩平！
          </span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            損益兩平銷量 (BEP)
          </p>
          <p className="text-lg sm:text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
            {result.breakEvenUnits !== null
              ? `${result.breakEvenUnits.toLocaleString('zh-TW')} 單位`
              : '無法達標'}
          </p>
          {result.breakEvenRevenue !== null && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              兩平營收 {formatCurrency(result.breakEvenRevenue)}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            單位邊際貢獻
          </p>
          <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
            {formatCurrency(result.unitContributionMargin)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            邊際貢獻率 {formatPercent(result.contributionMarginRatio, 1)}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            預估月營收 / 總成本
          </p>
          <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1">
            {formatCurrency(result.currentRevenue)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            成本 {formatCurrency(result.currentTotalCost)}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            預估月淨利 / 虧損
          </p>
          <p
            className={`text-lg sm:text-xl font-extrabold mt-1 ${
              isProfitable
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {isProfitable ? '+' : ''}
            {formatCurrency(result.currentProfit)}
          </p>
          {result.marginOfSafetyPct !== null && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              安全邊際 {formatPercent(result.marginOfSafetyPct, 1)}
            </p>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span>營收線 vs. 總成本線（交叉點即損益兩平點）</span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              總營收
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              總成本
            </span>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={result.chartSeries}
              margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
              <XAxis
                dataKey="units"
                type="number"
                domain={[0, 'dataMax']}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                tickFormatter={(v) => `${v}`}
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
                labelFormatter={(label) => `銷量：${Number(label).toLocaleString('zh-TW')} 單位`}
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'revenue' ? '總營收' : '總成本',
                ]}
              />
              {result.breakEvenUnits !== null && (
                <ReferenceLine
                  x={result.breakEvenUnits}
                  stroke="#6366f1"
                  strokeDasharray="4 4"
                  label={{
                    value: `BEP ${result.breakEvenUnits}`,
                    position: 'top',
                    fill: '#6366f1',
                    fontSize: 11,
                  }}
                />
              )}
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={3}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="totalCost"
                stroke="#f43f5e"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function RangeCard({
  label,
  display,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  display: string;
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
        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
          {display}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-600 cursor-pointer"
      />
    </div>
  );
}
