'use client';

import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { RotateCcw, Activity } from 'lucide-react';
import { calculateFinancialRatios, type HealthLevel } from '@/lib/simulators-math';
import type { FinancialRatiosConfig } from '@/lib/types';

interface Props {
  config?: Partial<FinancialRatiosConfig> | null;
}

const DEFAULT_CONFIG: FinancialRatiosConfig = {
  title: '財務比率互動體檢器',
  description: '調整損益表與資產負債表數字（單位：百萬元），即時計算五大財務指標與健康度燈號。',
  revenue: 1000,
  cogs: 580,
  netIncome: 150,
  currentAssets: 420,
  currentLiabilities: 200,
  totalAssets: 1200,
  equity: 750,
};

const STATUS_BADGE: Record<HealthLevel, { text: string; className: string }> = {
  healthy: {
    text: '體質健康',
    className:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
  },
  caution: {
    text: '需持續觀察',
    className:
      'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
  },
  risk: {
    text: '警戒偏弱',
    className:
      'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300',
  },
};

export function FinancialRatiosSimulator({ config }: Props) {
  const defaults: FinancialRatiosConfig = {
    ...DEFAULT_CONFIG,
    ...(config ?? {}),
  };

  const [revenue, setRevenue] = useState(defaults.revenue);
  const [cogs, setCogs] = useState(defaults.cogs);
  const [netIncome, setNetIncome] = useState(defaults.netIncome);
  const [currentAssets, setCurrentAssets] = useState(defaults.currentAssets);
  const [currentLiabilities, setCurrentLiabilities] = useState(
    defaults.currentLiabilities
  );
  const [totalAssets, setTotalAssets] = useState(defaults.totalAssets);
  const [equity, setEquity] = useState(defaults.equity);

  const result = useMemo(
    () =>
      calculateFinancialRatios({
        revenue,
        cogs,
        netIncome,
        currentAssets,
        currentLiabilities,
        totalAssets,
        equity,
      }),
    [revenue, cogs, netIncome, currentAssets, currentLiabilities, totalAssets, equity]
  );

  const handleReset = () => {
    setRevenue(defaults.revenue);
    setCogs(defaults.cogs);
    setNetIncome(defaults.netIncome);
    setCurrentAssets(defaults.currentAssets);
    setCurrentLiabilities(defaults.currentLiabilities);
    setTotalAssets(defaults.totalAssets);
    setEquity(defaults.equity);
  };

  const chartData = [
    { name: '毛利率', value: Number(result.grossMargin.toFixed(1)), color: '#6366f1' },
    { name: '淨利率', value: Number(result.netMargin.toFixed(1)), color: '#0ea5e9' },
    { name: 'ROE', value: Number(result.roe.toFixed(1)), color: '#10b981' },
    { name: 'ROA', value: Number(result.roa.toFixed(1)), color: '#f59e0b' },
  ];

  return (
    <section className="my-8 rounded-2xl border-2 border-amber-200/80 dark:border-amber-800/70 bg-gradient-to-br from-white via-amber-50/30 to-emerald-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-950/80 px-3 py-1 text-xs font-semibold text-amber-800 dark:text-amber-300 mb-2">
            <Activity className="h-3.5 w-3.5" />
            互動模擬器 · 財報健檢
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

      {/* Inputs split into Income Statement & Balance Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            損益表項目（單位：百萬元）
          </h4>
          <MetricSlider label="營業收入" value={revenue} min={100} max={3000} step={20} onChange={setRevenue} />
          <MetricSlider label="營業成本 (COGS)" value={cogs} min={0} max={2500} step={20} onChange={setCogs} />
          <MetricSlider label="稅後淨利" value={netIncome} min={-200} max={800} step={10} onChange={setNetIncome} />
        </div>

        <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            資產負債表項目（單位：百萬元）
          </h4>
          <MetricSlider label="流動資產" value={currentAssets} min={50} max={1500} step={10} onChange={setCurrentAssets} />
          <MetricSlider label="流動負債" value={currentLiabilities} min={20} max={1000} step={10} onChange={setCurrentLiabilities} />
          <MetricSlider label="總資產" value={totalAssets} min={200} max={3000} step={50} onChange={setTotalAssets} />
          <MetricSlider label="股東權益" value={equity} min={50} max={2500} step={25} onChange={setEquity} />
        </div>
      </div>

      {/* 5 Health Ratio Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {result.ratios.map((item) => {
          const badge = STATUS_BADGE[item.status];
          return (
            <div
              key={item.key}
              className="rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {item.label}
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {item.value}
                  <span className="text-sm font-semibold text-slate-500 ml-0.5">
                    {item.unit}
                  </span>
                </p>
              </div>
              <div className="mt-2.5 space-y-1">
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                >
                  {badge.text}
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {item.benchmark}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* DuPont Identity + Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-2 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-center">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
            杜邦分析即時拆解（ROE 驅動因子）
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">稅後淨利率</span>
              <span className="font-bold text-sky-600 dark:text-sky-400">
                {result.netMargin.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">× 總資產周轉率</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {result.assetTurnover.toFixed(2)} 次
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">× 權益乘數（財務槓桿）</span>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {result.equityMultiplier.toFixed(2)} 倍
              </span>
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between text-base">
              <span className="font-bold text-slate-900 dark:text-white">= ROE</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                {result.roe.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            獲利能力百分比一覽（%）
          </p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} unit="%" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.3)',
                    backgroundColor: 'rgba(15, 23, 42, 0.94)',
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v}%`, '數值']}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={52}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
          {value.toLocaleString('zh-TW')} M
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-500 cursor-pointer"
      />
    </div>
  );
}
