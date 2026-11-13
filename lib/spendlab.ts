import { Category, money } from './data';
import { PacePilotResult, computePacePilot } from './pacepilot';

export type AffordabilityRating = 'safe' | 'stretch' | 'strained' | 'unaffordable';

export interface PlannedPurchase {
  name: string;
  amount: number;
  category: Category;
}

export interface SpendLabBaseline {
  balance: number;
  spent: number;
  budget: number;
  savings: number;
  upcomingBills: any[];
  referenceDate?: string;
  nextIncomeDate?: string;
  safetyCushion?: number;
  categoryBudgets?: Record<string, number>;
  categorySpent?: Record<string, number>;
}

export interface SpendLabSimulation {
  purchase: PlannedPurchase;
  currentBalance: number;
  projectedBalance: number;
  currentSpent: number;
  projectedSpent: number;
  currentBudgetRemaining: number;
  projectedBudgetRemaining: number;
  isBudgetOver: boolean;
  budgetOverAmount: number;
  currentDailyPace: number;
  projectedDailyPace: number;
  dailyPaceDelta: number;
  paceDropPercent: number;
  currentPacePilot: PacePilotResult;
  projectedPacePilot: PacePilotResult;
  affordability: AffordabilityRating;
  verdictTitle: string;
  verdictBadge: string;
  verdictSummary: string;
  insights: string[];
}

export function simulatePurchase(
  baseline: SpendLabBaseline,
  purchase: PlannedPurchase
): SpendLabSimulation {
  const currentPace = computePacePilot({
    balance: baseline.balance,
    upcomingBills: baseline.upcomingBills,
    savings: baseline.savings,
    safetyCushion: baseline.safetyCushion,
    referenceDate: baseline.referenceDate,
    nextIncomeDate: baseline.nextIncomeDate,
    budget: baseline.budget,
    spent: baseline.spent,
  });

  const projectedBalance = baseline.balance - purchase.amount;
  const projectedSpent = baseline.spent + purchase.amount;
  const currentBudgetRemaining = Math.max(0, baseline.budget - baseline.spent);
  const projectedBudgetRemaining = baseline.budget - projectedSpent;
  const isBudgetOver = projectedBudgetRemaining < 0;
  const budgetOverAmount = isBudgetOver ? Math.abs(projectedBudgetRemaining) : 0;

  const projectedPace = computePacePilot({
    balance: projectedBalance,
    upcomingBills: baseline.upcomingBills,
    savings: baseline.savings,
    safetyCushion: baseline.safetyCushion,
    referenceDate: baseline.referenceDate,
    nextIncomeDate: baseline.nextIncomeDate,
    budget: baseline.budget,
    spent: projectedSpent,
  });

  const dailyPaceDelta = projectedPace.recommendedDaily - currentPace.recommendedDaily;
  const paceDropPercent =
    currentPace.recommendedDaily > 0
      ? Math.round((Math.abs(dailyPaceDelta) / currentPace.recommendedDaily) * 100)
      : 100;

  let affordability: AffordabilityRating = 'safe';
  let verdictTitle = 'Looks Great to Proceed';
  let verdictBadge = 'Comfortably Affordable';
  let verdictSummary = `You can cover ${money(purchase.amount, 2)} without jeopardizing your upcoming bills or safety cushion.`;

  const insights: string[] = [];

  if (projectedBalance < currentPace.committedUpcoming + (baseline.safetyCushion || 250)) {
    affordability = 'unaffordable';
    verdictTitle = 'Critical Cash Flow Risk';
    verdictBadge = 'Not Recommended';
    verdictSummary = `This purchase would leave your balance below what is needed to cover your scheduled bills (${money(currentPace.committedUpcoming, 2)}) and emergency buffer.`;
    insights.push(`Balance will drop to ${money(projectedBalance, 2)}, below necessary commitments.`);
  } else if (isBudgetOver) {
    affordability = 'strained';
    verdictTitle = 'Over Monthly Budget';
    verdictBadge = 'Budget Exceeded';
    verdictSummary = `While you have the cash, this pushes you ${money(budgetOverAmount, 2)} past your ${money(baseline.budget)} monthly spending target.`;
    insights.push(`Exceeds monthly limit by ${money(budgetOverAmount, 2)}.`);
    insights.push(`Reduces your daily safe pace by ${money(Math.abs(dailyPaceDelta), 2)}/day (-${paceDropPercent}%).`);
  } else if (paceDropPercent >= 30) {
    affordability = 'stretch';
    verdictTitle = 'Noticeable Daily Pace Squeeze';
    verdictBadge = 'Noticeable Stretch';
    verdictSummary = `You can afford this, but your daily safe allowance drops from ${money(currentPace.recommendedDaily, 2)} to ${money(projectedPace.recommendedDaily, 2)}/day for the next ${currentPace.daysRemaining} days.`;
    insights.push(`Daily discretionary pace drops by ${paceDropPercent}%.`);
    insights.push(`Leaves ${money(projectedBudgetRemaining, 2)} remaining in your September budget.`);
  } else {
    insights.push(`Daily pace stays healthy at ${money(projectedPace.recommendedDaily, 2)}/day (only -${paceDropPercent}%).`);
    insights.push(`${money(projectedBudgetRemaining, 2)} buffer remains in your monthly spending plan.`);
    insights.push(`Scheduled bills (${money(currentPace.committedUpcoming, 2)}) remain 100% safeguarded.`);
  }

  return {
    purchase,
    currentBalance: baseline.balance,
    projectedBalance,
    currentSpent: baseline.spent,
    projectedSpent,
    currentBudgetRemaining,
    projectedBudgetRemaining,
    isBudgetOver,
    budgetOverAmount,
    currentDailyPace: currentPace.recommendedDaily,
    projectedDailyPace: projectedPace.recommendedDaily,
    dailyPaceDelta,
    paceDropPercent,
    currentPacePilot: currentPace,
    projectedPacePilot: projectedPace,
    affordability,
    verdictTitle,
    verdictBadge,
    verdictSummary,
    insights,
  };
}
