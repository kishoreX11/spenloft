import type { Category, Goal, Transaction } from './data';

export const categories: Category[] = [
  'Food & groceries',
  'Shopping',
  'Transport',
  'Subscriptions',
  'Home & bills',
  'Health',
  'Other',
];

export type TimePeriod = 'month' | 'lastMonth' | 'quarter' | 'year' | 'all';

export interface PeriodDateRange {
  start: string;
  end: string;
  label: string;
  period: TimePeriod;
}

export interface PeriodMetrics {
  period: TimePeriod;
  startDate: string;
  endDate: string;
  label: string;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number | null;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
  averageExpense: number;
  averageIncome: number;
  daysInPeriod: number;
  dailyAverageExpense: number;
}

export type BudgetWarningStatus = 'on_track' | 'approaching' | 'exceeded';

export interface CategoryBreakdownItem {
  category: Category;
  amount: number;
  percentage: number;
  transactionCount: number;
  averageSpend: number;
  budgetLimit: number;
  remainingBudget: number;
  budgetPercentage: number;
  budgetStatus: BudgetWarningStatus;
  warningMessage?: string;
}

export interface PercentageChangeResult {
  percent: number | null;
  label: string;
  direction: 'up' | 'down' | 'flat' | 'new';
  isValidBaseline: boolean;
}

export interface CategoryChangeItem {
  category: Category;
  current: number;
  previous: number;
  delta: number;
  change: PercentageChangeResult;
}

export interface MonthComparison {
  currentMonthKey: string;
  currentMonthLabel: string;
  previousMonthKey: string;
  previousMonthLabel: string;
  hasPreviousData: boolean;
  currentIncome: number;
  previousIncome: number;
  incomeDelta: number;
  incomeChange: PercentageChangeResult;
  currentExpenses: number;
  previousExpenses: number;
  expenseDelta: number;
  expenseChange: PercentageChangeResult;
  currentNetSavings: number;
  previousNetSavings: number;
  netSavingsDelta: number;
  netSavingsChange: PercentageChangeResult;
  categoryChanges: CategoryChangeItem[];
  topIncrease?: { category: Category; delta: number; formattedDelta: string };
  topDecrease?: { category: Category; delta: number; formattedDelta: string };
}

export interface SavingsInsightItem {
  id: string;
  name: string;
  target: number;
  saved: number;
  remaining: number;
  percentage: number;
  targetDate: string;
  targetDateLabel: string;
  monthsRemaining: number;
  requiredMonthlySaving: number;
  isCompleted: boolean;
  statusLabel: string;
}

export interface ChartTrendPoint {
  key: string;
  label: string;
  sublabel: string;
  expenses: number;
  income: number;
  net: number;
  transactionCount: number;
}

/**
 * Standard category budget allocation distribution (sum = 1.0).
 * Matches Spenloft default allocation proportions for predictable, explainable limits.
 */
export const CATEGORY_BUDGET_RATIOS: Record<Category, number> = {
  'Home & bills': 2200 / 4800,       // ~45.83%
  'Food & groceries': 700 / 4800,    // ~14.58%
  'Shopping': 600 / 4800,            // ~12.50%
  'Transport': 300 / 4800,           // ~6.25%
  'Subscriptions': 100 / 4800,       // ~2.08%
  'Health': 300 / 4800,              // ~6.25%
  'Other': 600 / 4800,               // ~12.50%
  'Income': 0,
};

/**
 * Safely computes percentage change between current and previous values.
 * Handles zero-value baselines and sign differences cleanly without NaN or Infinity.
 */
export function calculatePercentageChange(current: number, baseline: number): PercentageChangeResult {
  if (baseline === 0) {
    if (current === 0) {
      return { percent: 0, label: '0%', direction: 'flat', isValidBaseline: true };
    }
    return {
      percent: null,
      label: 'New this month',
      direction: 'new',
      isValidBaseline: false,
    };
  }

  const delta = current - baseline;
  const pct = Math.round((delta / Math.abs(baseline)) * 100);

  if (pct === 0) {
    return { percent: 0, label: '0%', direction: 'flat', isValidBaseline: true };
  }

  return {
    percent: pct,
    label: pct > 0 ? `+${pct}%` : `${pct}%`,
    direction: pct > 0 ? 'up' : 'down',
    isValidBaseline: true,
  };
}

/**
 * Helper to parse YYYY-MM-DD or YYYY-MM into Date object safely in UTC noon.
 */
export function parseIsoDate(dateStr: string): Date {
  const normalized = dateStr.length === 7 ? `${dateStr}-01` : dateStr;
  return new Date(`${normalized}T12:00:00Z`);
}

/**
 * Helper to compute previous month key 'YYYY-MM' from 'YYYY-MM'.
 */
export function getPreviousMonthKey(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  if (month === 1) {
    return `${year - 1}-12`;
  }
  const prevMonth = month - 1;
  return `${year}-${prevMonth < 10 ? '0' : ''}${prevMonth}`;
}

/**
 * Formats a month key 'YYYY-MM' into a user-friendly label like 'September 2026'.
 */
export function formatMonthKey(monthKey: string): string {
  const date = parseIsoDate(monthKey);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/**
 * Resolves date range bounds and human label for selectable periods.
 */
export function getPeriodDateRange(period: TimePeriod, referenceDate = '2026-09-19'): PeriodDateRange {
  const ref = parseIsoDate(referenceDate);
  const refYear = ref.getUTCFullYear();
  const refMonth = ref.getUTCMonth(); // 0-indexed
  const activeMonthKey = `${refYear}-${refMonth + 1 < 10 ? '0' : ''}${refMonth + 1}`;

  switch (period) {
    case 'month': {
      const daysInMonth = new Date(Date.UTC(refYear, refMonth + 1, 0)).getUTCDate();
      return {
        start: `${activeMonthKey}-01`,
        end: `${activeMonthKey}-${daysInMonth < 10 ? '0' : ''}${daysInMonth}`,
        label: formatMonthKey(activeMonthKey),
        period,
      };
    }
    case 'lastMonth': {
      const prevKey = getPreviousMonthKey(activeMonthKey);
      const [py, pm] = prevKey.split('-').map(Number);
      const daysInPrev = new Date(Date.UTC(py, pm, 0)).getUTCDate();
      return {
        start: `${prevKey}-01`,
        end: `${prevKey}-${daysInPrev < 10 ? '0' : ''}${daysInPrev}`,
        label: formatMonthKey(prevKey),
        period,
      };
    }
    case 'quarter': {
      // 3 months ending in current month
      const startMonthIndex = refMonth - 2;
      const startYear = startMonthIndex < 0 ? refYear - 1 : refYear;
      const normalizedStartMonth = ((startMonthIndex % 12) + 12) % 12 + 1;
      const startMonthKey = `${startYear}-${normalizedStartMonth < 10 ? '0' : ''}${normalizedStartMonth}`;
      const daysInEndMonth = new Date(Date.UTC(refYear, refMonth + 1, 0)).getUTCDate();
      return {
        start: `${startMonthKey}-01`,
        end: `${activeMonthKey}-${daysInEndMonth < 10 ? '0' : ''}${daysInEndMonth}`,
        label: `Last 3 Months (${formatMonthKey(startMonthKey).split(' ')[0]} – ${formatMonthKey(activeMonthKey)})`,
        period,
      };
    }
    case 'year': {
      const daysInEndMonth = new Date(Date.UTC(refYear, refMonth + 1, 0)).getUTCDate();
      return {
        start: `${refYear}-01-01`,
        end: `${refYear}-12-31`,
        label: `Year ${refYear}`,
        period,
      };
    }
    case 'all':
    default: {
      return {
        start: '1970-01-01',
        end: '2099-12-31',
        label: 'All Time',
        period,
      };
    }
  }
}

/**
 * Filters transactions that fall inclusively within the given date bounds.
 */
export function filterTransactionsByDateRange(
  transactions: Transaction[],
  startDate: string,
  endDate: string
): Transaction[] {
  return transactions.filter(t => t.date >= startDate && t.date <= endDate);
}

/**
 * Calculates overall financial aggregates for a selected period.
 */
export function computePeriodMetrics(
  transactions: Transaction[],
  period: TimePeriod,
  referenceDate = '2026-09-19'
): PeriodMetrics {
  const range = getPeriodDateRange(period, referenceDate);
  const filtered = filterTransactionsByDateRange(transactions, range.start, range.end);

  let totalIncome = 0;
  let totalExpenses = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const t of filtered) {
    if (t.amount > 0) {
      totalIncome += t.amount;
      incomeCount += 1;
    } else if (t.amount < 0) {
      totalExpenses += Math.abs(t.amount);
      expenseCount += 1;
    }
  }

  totalIncome = Math.round(totalIncome * 100) / 100;
  totalExpenses = Math.round(totalExpenses * 100) / 100;
  const netSavings = Math.round((totalIncome - totalExpenses) * 100) / 100;
  const savingsRate =
    totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : null;

  const startMs = parseIsoDate(range.start).getTime();
  const endMs = parseIsoDate(range.end).getTime();
  const daysInPeriod = Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1);

  return {
    period,
    startDate: range.start,
    endDate: range.end,
    label: range.label,
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
    transactionCount: filtered.length,
    incomeCount,
    expenseCount,
    averageExpense: expenseCount > 0 ? Math.round((totalExpenses / expenseCount) * 100) / 100 : 0,
    averageIncome: incomeCount > 0 ? Math.round((totalIncome / incomeCount) * 100) / 100 : 0,
    daysInPeriod,
    dailyAverageExpense: Math.round((totalExpenses / daysInPeriod) * 100) / 100,
  };
}

/**
 * Computes category breakdown and budget intelligence warnings.
 * Uses explainable thresholds:
 * - 'on_track': < 80% of category budget used
 * - 'approaching': 80% to 100% of category budget used
 * - 'exceeded': > 100% of category budget used
 */
export function computeCategoryBreakdown(
  transactions: Transaction[],
  totalBudget: number,
  periodRange?: { start: string; end: string }
): CategoryBreakdownItem[] {
  const filtered = periodRange
    ? filterTransactionsByDateRange(transactions, periodRange.start, periodRange.end)
    : transactions;

  const expenseTxns = filtered.filter(t => t.amount < 0);
  const totalExpense = expenseTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0);

  return categories.map(category => {
    const catTxns = expenseTxns.filter(t => t.category === category);
    const amount = Math.round(catTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100) / 100;
    const count = catTxns.length;
    const averageSpend = count > 0 ? Math.round((amount / count) * 100) / 100 : 0;
    const percentage = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;

    const ratio = CATEGORY_BUDGET_RATIOS[category] || 0.1;
    const budgetLimit = Math.round(totalBudget * ratio);
    const remainingBudget = Math.round((budgetLimit - amount) * 100) / 100;
    const budgetPercentage = budgetLimit > 0 ? Math.round((amount / budgetLimit) * 100) : 0;

    let budgetStatus: BudgetWarningStatus = 'on_track';
    let warningMessage: string | undefined;

    if (amount > budgetLimit) {
      budgetStatus = 'exceeded';
      const overAmount = Math.round((amount - budgetLimit) * 100) / 100;
      warningMessage = `Exceeded limit by ${overAmount}. Consider pausing non-essential purchases.`;
    } else if (budgetPercentage >= 80) {
      budgetStatus = 'approaching';
      warningMessage = `Approaching limit (${budgetPercentage}% used). ${remainingBudget} remaining for this cycle.`;
    } else {
      warningMessage = `${remainingBudget} left in budget.`;
    }

    return {
      category,
      amount,
      percentage,
      transactionCount: count,
      averageSpend,
      budgetLimit,
      remainingBudget,
      budgetPercentage,
      budgetStatus,
      warningMessage,
    };
  }).sort((a, b) => b.amount - a.amount);
}

/**
 * Computes month-over-month comparison between current active month and preceding month.
 * Extracts major category changes and guarantees safe percentage math.
 */
export function computeMonthComparison(
  transactions: Transaction[],
  currentMonthKey = '2026-09'
): MonthComparison {
  const previousMonthKey = getPreviousMonthKey(currentMonthKey);
  const currentMonthLabel = formatMonthKey(currentMonthKey);
  const previousMonthLabel = formatMonthKey(previousMonthKey);

  const currentTxns = transactions.filter(t => t.date.startsWith(currentMonthKey));
  const prevTxns = transactions.filter(t => t.date.startsWith(previousMonthKey));

  const hasPreviousData = prevTxns.length > 0;

  const currentIncome = Math.round(
    currentTxns.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0) * 100
  ) / 100;
  const previousIncome = Math.round(
    prevTxns.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0) * 100
  ) / 100;
  const incomeDelta = Math.round((currentIncome - previousIncome) * 100) / 100;
  const incomeChange = calculatePercentageChange(currentIncome, previousIncome);

  const currentExpenses = Math.round(
    currentTxns.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100
  ) / 100;
  const previousExpenses = Math.round(
    prevTxns.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100
  ) / 100;
  const expenseDelta = Math.round((currentExpenses - previousExpenses) * 100) / 100;
  const expenseChange = calculatePercentageChange(currentExpenses, previousExpenses);

  const currentNetSavings = Math.round((currentIncome - currentExpenses) * 100) / 100;
  const previousNetSavings = Math.round((previousIncome - previousExpenses) * 100) / 100;
  const netSavingsDelta = Math.round((currentNetSavings - previousNetSavings) * 100) / 100;
  const netSavingsChange = calculatePercentageChange(currentNetSavings, previousNetSavings);

  const categoryChanges: CategoryChangeItem[] = categories.map(category => {
    const cur = Math.round(
      currentTxns
        .filter(t => t.category === category && t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100
    ) / 100;

    const prev = Math.round(
      prevTxns
        .filter(t => t.category === category && t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0) * 100
    ) / 100;

    const delta = Math.round((cur - prev) * 100) / 100;
    const change = calculatePercentageChange(cur, prev);

    return {
      category,
      current: cur,
      previous: prev,
      delta,
      change,
    };
  }).filter(c => c.current > 0 || c.previous > 0);

  // Identify top category increase and decrease
  const sortedByDelta = [...categoryChanges].sort((a, b) => b.delta - a.delta);
  const topInc = sortedByDelta.length > 0 && sortedByDelta[0].delta > 0
    ? {
        category: sortedByDelta[0].category,
        delta: sortedByDelta[0].delta,
        formattedDelta: `+${sortedByDelta[0].delta}`,
      }
    : undefined;

  const decCandidates = sortedByDelta.filter(c => c.delta < 0);
  const topDec = decCandidates.length > 0
    ? {
        category: decCandidates[decCandidates.length - 1].category,
        delta: decCandidates[decCandidates.length - 1].delta,
        formattedDelta: `${decCandidates[decCandidates.length - 1].delta}`,
      }
    : undefined;

  return {
    currentMonthKey,
    currentMonthLabel,
    previousMonthKey,
    previousMonthLabel,
    hasPreviousData,
    currentIncome,
    previousIncome,
    incomeDelta,
    incomeChange,
    currentExpenses,
    previousExpenses,
    expenseDelta,
    expenseChange,
    currentNetSavings,
    previousNetSavings,
    netSavingsDelta,
    netSavingsChange,
    categoryChanges,
    topIncrease: topInc,
    topDecrease: topDec,
  };
}

/**
 * Computes trend data points for chart rendering from actual stored transactions.
 * Never uses fabricated mock arrays.
 * For month: splits the month into 5 weekly buckets (Days 1-7, 8-14, 15-21, 22-28, 29-31).
 * For multi-month: groups by month.
 */
export function computeTrendData(
  transactions: Transaction[],
  period: TimePeriod,
  referenceDate = '2026-09-19'
): ChartTrendPoint[] {
  const range = getPeriodDateRange(period, referenceDate);
  const filtered = filterTransactionsByDateRange(transactions, range.start, range.end);

  if (period === 'month' || period === 'lastMonth') {
    // 5 weekly buckets within the month
    const monthKey = range.start.slice(0, 7);
    const [year, month] = monthKey.split('-').map(Number);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

    const weekRanges = [
      { start: 1, end: 7, label: 'W1', sublabel: '1–7' },
      { start: 8, end: 14, label: 'W2', sublabel: '8–14' },
      { start: 15, end: 21, label: 'W3', sublabel: '15–21' },
      { start: 22, end: 28, label: 'W4', sublabel: '22–28' },
      { start: 29, end: daysInMonth, label: 'W5', sublabel: `29–${daysInMonth}` },
    ];

    return weekRanges.map(wr => {
      const weekTxns = filtered.filter(t => {
        const day = parseInt(t.date.slice(8, 10), 10);
        return day >= wr.start && day <= wr.end;
      });

      let expenses = 0;
      let income = 0;
      for (const t of weekTxns) {
        if (t.amount < 0) expenses += Math.abs(t.amount);
        else if (t.amount > 0) income += t.amount;
      }

      expenses = Math.round(expenses * 100) / 100;
      income = Math.round(income * 100) / 100;

      return {
        key: `week-${wr.label}`,
        label: wr.label,
        sublabel: wr.sublabel,
        expenses,
        income,
        net: Math.round((income - expenses) * 100) / 100,
        transactionCount: weekTxns.length,
      };
    });
  }

  // Multi-month aggregation (grouped by YYYY-MM)
  const monthMap: Record<string, { expenses: number; income: number; count: number }> = {};
  for (const t of filtered) {
    const m = t.date.slice(0, 7);
    if (!monthMap[m]) monthMap[m] = { expenses: 0, income: 0, count: 0 };
    if (t.amount < 0) monthMap[m].expenses += Math.abs(t.amount);
    else if (t.amount > 0) monthMap[m].income += t.amount;
    monthMap[m].count += 1;
  }

  const sortedMonths = Object.keys(monthMap).sort();
  if (sortedMonths.length === 0) {
    return [];
  }

  return sortedMonths.map(m => {
    const item = monthMap[m];
    const exp = Math.round(item.expenses * 100) / 100;
    const inc = Math.round(item.income * 100) / 100;
    const monthLabel = parseIsoDate(m).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });

    return {
      key: m,
      label: monthLabel,
      sublabel: m,
      expenses: exp,
      income: inc,
      net: Math.round((inc - exp) * 100) / 100,
      transactionCount: item.count,
    };
  });
}

/**
 * Computes savings progress and monthly pacing recommendations from persisted goals.
 * Does NOT invent historical contributions or new transactions.
 */
export function computeSavingsInsights(
  goals: Goal[],
  referenceDate = '2026-09-19'
): {
  goals: SavingsInsightItem[];
  totalSaved: number;
  totalTarget: number;
  overallPercentage: number;
  monthlyTotalRequired: number;
  completedCount: number;
  activeCount: number;
} {
  const ref = parseIsoDate(referenceDate);
  const refYear = ref.getUTCFullYear();
  const refMonth = ref.getUTCMonth();

  let totalSaved = 0;
  let totalTarget = 0;
  let monthlyTotalRequired = 0;
  let completedCount = 0;
  let activeCount = 0;

  const items: SavingsInsightItem[] = goals.map(goal => {
    totalSaved += goal.saved;
    totalTarget += goal.target;

    const remaining = Math.max(0, Math.round((goal.target - goal.saved) * 100) / 100);
    const percentage = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
    const isCompleted = goal.saved >= goal.target;

    const targetDateObj = parseIsoDate(goal.date);
    const targetYear = targetDateObj.getUTCFullYear();
    const targetMonth = targetDateObj.getUTCMonth();
    const monthsRemaining = Math.max(
      1,
      (targetYear - refYear) * 12 + (targetMonth - refMonth)
    );

    const requiredMonthlySaving = isCompleted ? 0 : Math.ceil(remaining / monthsRemaining);
    if (!isCompleted) {
      monthlyTotalRequired += requiredMonthlySaving;
      activeCount += 1;
    } else {
      completedCount += 1;
    }

    const targetDateLabel = targetDateObj.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const statusLabel = isCompleted
      ? 'Goal completed!'
      : `${percentage}% saved · ${monthsRemaining} mo remaining`;

    return {
      id: goal.id,
      name: goal.name,
      target: goal.target,
      saved: goal.saved,
      remaining,
      percentage,
      targetDate: goal.date,
      targetDateLabel,
      monthsRemaining,
      requiredMonthlySaving,
      isCompleted,
      statusLabel,
    };
  });

  const overallPercentage = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

  return {
    goals: items,
    totalSaved: Math.round(totalSaved * 100) / 100,
    totalTarget: Math.round(totalTarget * 100) / 100,
    overallPercentage,
    monthlyTotalRequired,
    completedCount,
    activeCount,
  };
}
