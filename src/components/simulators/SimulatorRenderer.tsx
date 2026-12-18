'use client';

import type {
  SimulatorType,
  CompoundInterestConfig,
  BreakEvenConfig,
  FinancialRatiosConfig,
} from '@/lib/types';
import { CompoundInterestSimulator } from './CompoundInterestSimulator';
import { BreakEvenSimulator } from './BreakEvenSimulator';
import { FinancialRatiosSimulator } from './FinancialRatiosSimulator';

interface Props {
  type: SimulatorType;
  config?: Record<string, unknown> | null;
}

export function SimulatorRenderer({ type, config }: Props) {
  if (type === 'none') return null;

  if (type === 'compound_interest') {
    return (
      <CompoundInterestSimulator
        config={config as Partial<CompoundInterestConfig> | null}
      />
    );
  }

  if (type === 'break_even') {
    return (
      <BreakEvenSimulator config={config as Partial<BreakEvenConfig> | null} />
    );
  }

  if (type === 'financial_ratios') {
    return (
      <FinancialRatiosSimulator
        config={config as Partial<FinancialRatiosConfig> | null}
      />
    );
  }

  return null;
}
