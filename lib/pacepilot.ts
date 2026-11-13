import { UpcomingBill, money } from './data';

export type PaceStatus = 'comfortable' | 'steady' | 'tight' | 'depleted';

export interface PacePilotInput {
  balance: number;
  upcomingBills: UpcomingBill[];
  savings: number;
  safetyCushion?: number;
  referenceDate?: string; // YYYY-MM-DD, e.g. '2026-09-19'
  nextIncomeDate?: string; // YYYY-MM-DD, e.g. '2026-10-01'
  budget?: number;
  spent?: number;
}

export interface PacePilotResult {
  dailySafeToSpend: number;
  budgetDailyPace: number;
  recommendedDaily: number;
  daysRemaining: number;
  committedUpcoming: number;
  safetyCushion: number;
  savingsReserved: number;
  discretionaryFund: number;
  referenceDate: string;
  nextIncomeDate: string;
  status: PaceStatus;
  statusLabel: string;
  headline: string;
  advice: string;
}

export function parseDate(d: string): Date {
  return new Date(d + 'T12:00:00Z');
}

export function calculateDaysBetween(startDate: string, endDate: string): number {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const diffMs = end.getTime() - start.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

export function computePacePilot(input: PacePilotInput): PacePilotResult {
  const referenceDate = input.referenceDate || '2026-09-19';
  const nextIncomeDate = input.nextIncomeDate || '2026-10-01';
  const safetyCushion = input.safetyCushion !== undefined ? input.safetyCushion : 250;
  const savingsReserved = input.savings || 0;
  const budget = input.budget || 4800;
  const spent = input.spent || 0;

  const daysRemaining = calculateDaysBetween(referenceDate, nextIncomeDate);

  // Sum up all unpaid upcoming bills up to or including next income
  const committedUpcoming = (input.upcomingBills || [])
    .filter(b => !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0);

  // Discretionary pool after commitments, reserved savings, and cushion
  const netLiquid = input.balance - committedUpcoming - savingsReserved;
  const discretionaryFund = Math.max(0, netLiquid - safetyCushion);

  // Daily safe-to-spend from cash flow
  const dailySafeToSpend = Math.round((discretionaryFund / daysRemaining) * 100) / 100;

  // Daily pace from monthly budget limit
  const budgetRemaining = Math.max(0, budget - spent);
  const budgetDailyPace = Math.round((budgetRemaining / daysRemaining) * 100) / 100;

  // The recommended daily amount is bounded by budget pace if a budget is set and lower than cash flow
  const recommendedDaily = Math.min(dailySafeToSpend, budgetDailyPace > 0 ? budgetDailyPace : dailySafeToSpend);

  let status: PaceStatus = 'comfortable';
  let statusLabel = 'Comfortable Pace';
  let headline = `You’re in a solid rhythm.`;
  let advice = `Safe to spend ${money(recommendedDaily, 2)} a day through ${new Date(nextIncomeDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} after bills and goals are covered.`;

  if (recommendedDaily <= 0 || discretionaryFund <= 0) {
    status = 'depleted';
    statusLabel = 'Pace Exhausted';
    headline = 'Safe allowance fully committed.';
    advice = `Your upcoming bills (${money(committedUpcoming, 2)}) and savings require your full remaining balance until next income.`;
  } else if (recommendedDaily < 25) {
    status = 'tight';
    statusLabel = 'Tight Pace';
    headline = 'A gentle slowdown is recommended.';
    advice = `Keep discretionary purchases minimal. You have ${money(recommendedDaily, 2)}/day until next income.`;
  } else if (recommendedDaily < 60) {
    status = 'steady';
    statusLabel = 'Steady Pace';
    headline = 'On track with balanced spending.';
    advice = `You have ${money(recommendedDaily, 2)}/day for discretionary spending while preserving ${money(safetyCushion)} cushion.`;
  }

  return {
    dailySafeToSpend,
    budgetDailyPace,
    recommendedDaily,
    daysRemaining,
    committedUpcoming,
    safetyCushion,
    savingsReserved,
    discretionaryFund,
    referenceDate,
    nextIncomeDate,
    status,
    statusLabel,
    headline,
    advice,
  };
}
