'use client';

import { useState } from 'react';
import { TrendingUp, Scale, Activity } from 'lucide-react';
import { CompoundInterestSimulator } from './simulators/CompoundInterestSimulator';
import { BreakEvenSimulator } from './simulators/BreakEvenSimulator';
import { FinancialRatiosSimulator } from './simulators/FinancialRatiosSimulator';

const TABS = [
  { id: 'compound', label: '複利與定期定額', icon: TrendingUp },
  { id: 'breakeven', label: '損益兩平與定價', icon: Scale },
  { id: 'ratios', label: '財務比率健檢', icon: Activity },
] as const;

export function HomeSimulatorShowcase() {
  const [active, setActive] = useState<(typeof TABS)[number]['id']>('compound');

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2 mb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isSelected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                isSelected
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-brand-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {active === 'compound' && <CompoundInterestSimulator />}
      {active === 'breakeven' && <BreakEvenSimulator />}
      {active === 'ratios' && <FinancialRatiosSimulator />}
    </div>
  );
}
