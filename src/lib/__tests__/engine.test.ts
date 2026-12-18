import { describe, it, expect } from 'vitest';
import {
  calculateCompoundInterest,
  calculateBreakEven,
  calculateFinancialRatios,
} from '../simulators-math';
import { gradeQuestion, gradeQuiz, parseNumericInput } from '../quiz-grader';
import type { Question } from '../types';

describe('Financial Simulators Math Engine', () => {
  it('calculates compound interest & rule of 72 accurately', () => {
    const res = calculateCompoundInterest({
      initialPrincipal: 100000,
      monthlyContribution: 0,
      annualRate: 12,
      years: 1,
    });
    // 1% monthly compounded 12 times: 100000 * 1.01^12 = 112682.5 -> 112683
    expect(res.finalBalance).toBe(112683);
    expect(res.totalContributed).toBe(100000);
    expect(res.totalInterest).toBe(12683);
    expect(res.ruleOf72Years).toBe(6);
    expect(res.yearlySeries).toHaveLength(2);
  });

  it('calculates break-even point and profit accurately', () => {
    const res = calculateBreakEven({
      fixedCost: 120000,
      variableCostPerUnit: 45,
      pricePerUnit: 145,
      expectedUnits: 1600,
    });
    expect(res.unitContributionMargin).toBe(100);
    expect(res.breakEvenUnits).toBe(1200);
    expect(res.breakEvenRevenue).toBe(174000);
    expect(res.currentProfit).toBe(40000);
    expect(res.marginOfSafetyPct).toBeCloseTo(25, 1);
  });

  it('handles unviable pricing (price <= variable cost) safely', () => {
    const res = calculateBreakEven({
      fixedCost: 50000,
      variableCostPerUnit: 100,
      pricePerUnit: 80,
      expectedUnits: 500,
    });
    expect(res.breakEvenUnits).toBeNull();
    expect(res.currentProfit).toBeLessThan(0);
  });

  it('calculates financial ratios and DuPont identity accurately', () => {
    const res = calculateFinancialRatios({
      revenue: 1000,
      cogs: 580,
      netIncome: 150,
      currentAssets: 420,
      currentLiabilities: 200,
      totalAssets: 1200,
      equity: 750,
    });
    expect(res.grossMargin).toBeCloseTo(42, 1);
    expect(res.netMargin).toBeCloseTo(15, 1);
    expect(res.roe).toBeCloseTo(20, 1);
    expect(res.currentRatio).toBeCloseTo(2.1, 2);
    // DuPont check: netMargin * assetTurnover * equityMultiplier === roe
    expect(res.netMargin * res.assetTurnover * res.equityMultiplier).toBeCloseTo(
      res.roe,
      5
    );
  });
});

describe('5-Type Quiz Grading Engine', () => {
  const sampleQuestions: Question[] = [
    {
      id: 'q1',
      lessonId: 'l1',
      type: 'single_choice',
      promptMd: 'Single',
      options: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      correctAnswer: 'b',
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '',
      sortOrder: 1,
    },
    {
      id: 'q2',
      lessonId: 'l1',
      type: 'multi_choice',
      promptMd: 'Multi',
      options: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
        { id: 'c', label: 'C' },
      ],
      correctAnswer: ['a', 'c'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '',
      sortOrder: 2,
    },
    {
      id: 'q3',
      lessonId: 'l1',
      type: 'true_false',
      promptMd: 'TF',
      options: null,
      correctAnswer: true,
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '',
      sortOrder: 3,
    },
    {
      id: 'q4',
      lessonId: 'l1',
      type: 'fill_blank',
      promptMd: 'Fill',
      options: null,
      correctAnswer: ['72法則', 'Rule of 72'],
      numericTolerance: null,
      numericUnit: null,
      explanationMd: '',
      sortOrder: 4,
    },
    {
      id: 'q5',
      lessonId: 'l1',
      type: 'numeric',
      promptMd: 'Numeric',
      options: null,
      correctAnswer: 121000,
      numericTolerance: 10,
      numericUnit: '元',
      explanationMd: '',
      sortOrder: 5,
    },
  ];

  it('parses formatted numeric inputs cleanly', () => {
    expect(parseNumericInput('121,000元')).toBe(121000);
    expect(parseNumericInput(' 20.5% ')).toBe(20.5);
    expect(parseNumericInput('NT$1,200')).toBe(1200);
    expect(parseNumericInput('abc')).toBeNull();
  });

  it('grades all 5 question types accurately including order-independent multi-choice and tolerance', () => {
    const summary = gradeQuiz(sampleQuestions, {
      q1: 'b',
      q2: ['c', 'a'], // reversed order should still be correct
      q3: true,
      q4: '  rule of 72 ', // case & spaces tolerant
      q5: '121,008', // within ±10 tolerance
    });
    expect(summary.correctCount).toBe(5);
    expect(summary.score).toBe(100);
  });

  it('rejects numeric values outside tolerance and partial multi-choice', () => {
    expect(gradeQuestion(sampleQuestions[1], ['a']).isCorrect).toBe(false);
    expect(gradeQuestion(sampleQuestions[4], '121020').isCorrect).toBe(false);
    expect(gradeQuestion(sampleQuestions[4], '120990').isCorrect).toBe(true);
  });
});
