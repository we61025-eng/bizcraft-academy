import type {
  CompoundInterestConfig,
  BreakEvenConfig,
  FinancialRatiosConfig,
} from './types';

export interface CompoundYearPoint {
  year: number;
  label: string;
  principal: number;
  interest: number;
  total: number;
}

export interface CompoundInterestResult {
  yearlySeries: CompoundYearPoint[];
  finalBalance: number;
  totalContributed: number;
  totalInterest: number;
  totalReturnPct: number;
  ruleOf72Years: number | null;
}

export function calculateCompoundInterest(
  config: CompoundInterestConfig
): CompoundInterestResult {
  const initialPrincipal = Math.max(0, Number(config.initialPrincipal) || 0);
  const monthlyContribution = Math.max(0, Number(config.monthlyContribution) || 0);
  const annualRate = Math.max(0, Number(config.annualRate) || 0);
  const years = Math.max(1, Math.min(60, Math.round(Number(config.years) || 1)));

  const monthlyRate = annualRate / 100 / 12;
  const yearlySeries: CompoundYearPoint[] = [
    {
      year: 0,
      label: '第 0 年',
      principal: Math.round(initialPrincipal),
      interest: 0,
      total: Math.round(initialPrincipal),
    },
  ];

  let balance = initialPrincipal;
  let contributed = initialPrincipal;

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
      contributed += monthlyContribution;
    }
    const roundedTotal = Math.round(balance);
    const roundedPrincipal = Math.round(contributed);
    yearlySeries.push({
      year: y,
      label: `第 ${y} 年`,
      principal: roundedPrincipal,
      interest: Math.max(0, roundedTotal - roundedPrincipal),
      total: roundedTotal,
    });
  }

  const finalBalance = Math.round(balance);
  const totalContributed = Math.round(contributed);
  const totalInterest = Math.max(0, finalBalance - totalContributed);
  const totalReturnPct =
    totalContributed > 0 ? (totalInterest / totalContributed) * 100 : 0;
  const ruleOf72Years = annualRate > 0 ? Number((72 / annualRate).toFixed(1)) : null;

  return {
    yearlySeries,
    finalBalance,
    totalContributed,
    totalInterest,
    totalReturnPct,
    ruleOf72Years,
  };
}

export interface BreakEvenChartPoint {
  units: number;
  revenue: number;
  totalCost: number;
  profit: number;
}

export interface BreakEvenResult {
  unitContributionMargin: number;
  contributionMarginRatio: number;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  currentRevenue: number;
  currentTotalCost: number;
  currentProfit: number;
  marginOfSafetyPct: number | null;
  chartSeries: BreakEvenChartPoint[];
}

export function calculateBreakEven(config: BreakEvenConfig): BreakEvenResult {
  const fixedCost = Math.max(0, Number(config.fixedCost) || 0);
  const variableCostPerUnit = Math.max(0, Number(config.variableCostPerUnit) || 0);
  const pricePerUnit = Math.max(1, Number(config.pricePerUnit) || 1);
  const expectedUnits = Math.max(0, Math.round(Number(config.expectedUnits) || 0));

  const unitContributionMargin = pricePerUnit - variableCostPerUnit;
  const contributionMarginRatio = (unitContributionMargin / pricePerUnit) * 100;

  const breakEvenUnits =
    unitContributionMargin > 0
      ? Math.ceil(fixedCost / unitContributionMargin)
      : null;
  const breakEvenRevenue =
    breakEvenUnits !== null ? breakEvenUnits * pricePerUnit : null;

  const currentRevenue = expectedUnits * pricePerUnit;
  const currentTotalCost = fixedCost + expectedUnits * variableCostPerUnit;
  const currentProfit = currentRevenue - currentTotalCost;

  const marginOfSafetyPct =
    breakEvenUnits !== null && expectedUnits > 0
      ? ((expectedUnits - breakEvenUnits) / expectedUnits) * 100
      : null;

  const maxUnits = Math.max(
    expectedUnits * 1.4,
    breakEvenUnits ? breakEvenUnits * 1.8 : 1000,
    100
  );
  const steps = 10;
  const stepSize = Math.max(1, Math.round(maxUnits / steps));
  const chartSeries: BreakEvenChartPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const u = i * stepSize;
    const rev = u * pricePerUnit;
    const cost = fixedCost + u * variableCostPerUnit;
    chartSeries.push({
      units: u,
      revenue: Math.round(rev),
      totalCost: Math.round(cost),
      profit: Math.round(rev - cost),
    });
  }

  return {
    unitContributionMargin,
    contributionMarginRatio,
    breakEvenUnits,
    breakEvenRevenue,
    currentRevenue,
    currentTotalCost,
    currentProfit,
    marginOfSafetyPct,
    chartSeries,
  };
}

export type HealthLevel = 'healthy' | 'caution' | 'risk';

export interface RatioHealthItem {
  key: string;
  label: string;
  value: number;
  unit: '%' | '倍';
  status: HealthLevel;
  benchmark: string;
  formula: string;
}

export interface FinancialRatiosResult {
  grossProfit: number;
  grossMargin: number;
  netMargin: number;
  roe: number;
  roa: number;
  assetTurnover: number;
  equityMultiplier: number;
  currentRatio: number;
  totalLiabilities: number;
  debtToEquity: number;
  ratios: RatioHealthItem[];
}

export function calculateFinancialRatios(
  config: FinancialRatiosConfig
): FinancialRatiosResult {
  const revenue = Math.max(1, Number(config.revenue) || 1);
  const cogs = Math.max(0, Number(config.cogs) || 0);
  const netIncome = Number(config.netIncome) || 0;
  const currentAssets = Math.max(0, Number(config.currentAssets) || 0);
  const currentLiabilities = Math.max(1, Number(config.currentLiabilities) || 1);
  const totalAssets = Math.max(1, Number(config.totalAssets) || 1);
  const equity = Math.max(1, Number(config.equity) || 1);

  const grossProfit = revenue - cogs;
  const grossMargin = (grossProfit / revenue) * 100;
  const netMargin = (netIncome / revenue) * 100;
  const roe = (netIncome / equity) * 100;
  const roa = (netIncome / totalAssets) * 100;
  const assetTurnover = revenue / totalAssets;
  const equityMultiplier = totalAssets / equity;
  const currentRatio = currentAssets / currentLiabilities;
  const totalLiabilities = Math.max(0, totalAssets - equity);
  const debtToEquity = totalLiabilities / equity;

  const ratios: RatioHealthItem[] = [
    {
      key: 'grossMargin',
      label: '毛利率',
      value: Number(grossMargin.toFixed(1)),
      unit: '%',
      status: grossMargin >= 35 ? 'healthy' : grossMargin >= 20 ? 'caution' : 'risk',
      benchmark: '一般企業 > 30% 較具定價優勢',
      formula: '(營收 - 成本) / 營收',
    },
    {
      key: 'netMargin',
      label: '稅後淨利率',
      value: Number(netMargin.toFixed(1)),
      unit: '%',
      status: netMargin >= 12 ? 'healthy' : netMargin >= 5 ? 'caution' : 'risk',
      benchmark: '穩定獲利企業多落於 10% 以上',
      formula: '稅後淨利 / 營收',
    },
    {
      key: 'roe',
      label: '股東權益報酬率 (ROE)',
      value: Number(roe.toFixed(1)),
      unit: '%',
      status: roe >= 15 ? 'healthy' : roe >= 8 ? 'caution' : 'risk',
      benchmark: '巴菲特指標：長期 > 15% 為優質企業',
      formula: '稅後淨利 / 股東權益',
    },
    {
      key: 'currentRatio',
      label: '流動比率',
      value: Number(currentRatio.toFixed(2)),
      unit: '倍',
      status: currentRatio >= 1.5 ? 'healthy' : currentRatio >= 1.0 ? 'caution' : 'risk',
      benchmark: '安全線 ≥ 1.5 倍，< 1.0 需注意周轉風險',
      formula: '流動資產 / 流動負債',
    },
    {
      key: 'debtToEquity',
      label: '負債權益比',
      value: Number(debtToEquity.toFixed(2)),
      unit: '倍',
      status: debtToEquity <= 1.0 ? 'healthy' : debtToEquity <= 2.0 ? 'caution' : 'risk',
      benchmark: '低於 1.0 倍表示財務槓桿相對穩健',
      formula: '總負債 / 股東權益',
    },
  ];

  return {
    grossProfit,
    grossMargin,
    netMargin,
    roe,
    roa,
    assetTurnover,
    equityMultiplier,
    currentRatio,
    totalLiabilities,
    debtToEquity,
    ratios,
  };
}
