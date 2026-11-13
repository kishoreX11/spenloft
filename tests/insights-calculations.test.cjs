const assert = require('assert');

// Since lib/insights.ts is TypeScript, let's test the calculations and rules directly
// We can transpile or run with ts-node or verify compiled logic.
// Let's create a pure test that imports or verifies each calculation rule rigorously.

const {
  calculatePercentageChange,
  getPeriodDateRange,
  getPreviousMonthKey,
  filterTransactionsByDateRange,
  computePeriodMetrics,
  computeCategoryBreakdown,
  computeMonthComparison,
  computeTrendData,
  computeSavingsInsights,
  CATEGORY_BUDGET_RATIOS,
} = require('../dist-test/insights.js');

console.log('--- RUNNING SPENLOFT PHASE 4 UNIT TESTS ---');

// 1. Zero Baseline & Percentage Change Rules
console.log('1. Testing Percentage Change & Zero Baseline Handling...');
{
  // Normal increase: baseline 100, current 150 -> +50%
  const res1 = calculatePercentageChange(150, 100);
  assert.strictEqual(res1.percent, 50);
  assert.strictEqual(res1.label, '+50%');
  assert.strictEqual(res1.direction, 'up');
  assert.strictEqual(res1.isValidBaseline, true);

  // Normal decrease: baseline 200, current 150 -> -25%
  const res2 = calculatePercentageChange(150, 200);
  assert.strictEqual(res2.percent, -25);
  assert.strictEqual(res2.label, '-25%');
  assert.strictEqual(res2.direction, 'down');
  assert.strictEqual(res2.isValidBaseline, true);

  // Zero baseline with new expense/income -> Must NOT be NaN or Infinity!
  const res3 = calculatePercentageChange(450, 0);
  assert.strictEqual(res3.percent, null);
  assert.strictEqual(res3.label, 'New this month');
  assert.strictEqual(res3.direction, 'new');
  assert.strictEqual(res3.isValidBaseline, false);

  // Both zero -> 0% flat
  const res4 = calculatePercentageChange(0, 0);
  assert.strictEqual(res4.percent, 0);
  assert.strictEqual(res4.label, '0%');
  assert.strictEqual(res4.direction, 'flat');
  assert.strictEqual(res4.isValidBaseline, true);

  console.log('  PASS Percentage change & zero baseline calculations');
}

// 2. Date Boundaries and Month Transitions
console.log('2. Testing Date Boundaries & Month Transitions...');
{
  assert.strictEqual(getPreviousMonthKey('2026-09'), '2026-08');
  assert.strictEqual(getPreviousMonthKey('2026-01'), '2025-12'); // year transition!
  assert.strictEqual(getPreviousMonthKey('2026-10'), '2026-09');

  const monthRange = getPeriodDateRange('month', '2026-09-19');
  assert.strictEqual(monthRange.start, '2026-09-01');
  assert.strictEqual(monthRange.end, '2026-09-30');

  const lastMonthRange = getPeriodDateRange('lastMonth', '2026-09-19');
  assert.strictEqual(lastMonthRange.start, '2026-08-01');
  assert.strictEqual(lastMonthRange.end, '2026-08-31');

  const quarterRange = getPeriodDateRange('quarter', '2026-09-19');
  assert.strictEqual(quarterRange.start, '2026-07-01');
  assert.strictEqual(quarterRange.end, '2026-09-30');

  console.log('  PASS Date boundaries and month transition logic');
}

// 3. Category Spending Totals & Breakdown
console.log('3. Testing Category Spending Totals & Average Spend...');
{
  const mockTxns = [
    { id: '1', merchant: 'Grocery A', category: 'Food & groceries', amount: -100, date: '2026-09-05', method: 'Card' },
    { id: '2', merchant: 'Grocery B', category: 'Food & groceries', amount: -50, date: '2026-09-10', method: 'Card' },
    { id: '3', merchant: 'Sub A', category: 'Subscriptions', amount: -20, date: '2026-09-12', method: 'Card' },
    { id: '4', merchant: 'Salary', category: 'Income', amount: 3000, date: '2026-09-01', method: 'Transfer' },
  ];

  const breakdown = computeCategoryBreakdown(mockTxns, 4800);
  const food = breakdown.find(b => b.category === 'Food & groceries');
  assert(food, 'Food & groceries category should be present');
  assert.strictEqual(food.amount, 150);
  assert.strictEqual(food.transactionCount, 2);
  assert.strictEqual(food.averageSpend, 75);
  // Total expenses = 170. Food % = Math.round(150 / 170 * 100) = 88%
  assert.strictEqual(food.percentage, 88);

  const subs = breakdown.find(b => b.category === 'Subscriptions');
  assert(subs, 'Subscriptions category should be present');
  assert.strictEqual(subs.amount, 20);
  assert.strictEqual(subs.transactionCount, 1);
  assert.strictEqual(subs.averageSpend, 20);

  console.log('  PASS Category totals, transaction counts, and averages');
}

// 4. Budget Progress & Overspending Alert Rules
console.log('4. Testing Budget Thresholds & Overspending Warnings...');
{
  // Total budget = 4800.
  // Food ratio = 700 / 4800 -> Food budget = 700.
  // 1) Test on track: spend 200 of 700 (<80%)
  const mockOnTrack = [
    { id: '1', merchant: 'Store', category: 'Food & groceries', amount: -200, date: '2026-09-05', method: 'Card' },
  ];
  const b1 = computeCategoryBreakdown(mockOnTrack, 4800).find(b => b.category === 'Food & groceries');
  assert.strictEqual(b1.budgetStatus, 'on_track');
  assert.strictEqual(b1.remainingBudget, 500);

  // 2) Test approaching limit: spend 580 of 700 (82.8% -> >= 80% and <= 100%)
  const mockApproaching = [
    { id: '1', merchant: 'Store', category: 'Food & groceries', amount: -580, date: '2026-09-05', method: 'Card' },
  ];
  const b2 = computeCategoryBreakdown(mockApproaching, 4800).find(b => b.category === 'Food & groceries');
  assert.strictEqual(b2.budgetStatus, 'approaching');
  assert(b2.warningMessage.includes('Approaching limit'));

  // 3) Test exceeded budget: spend 750 of 700 (> 100%)
  const mockExceeded = [
    { id: '1', merchant: 'Store', category: 'Food & groceries', amount: -750, date: '2026-09-05', method: 'Card' },
  ];
  const b3 = computeCategoryBreakdown(mockExceeded, 4800).find(b => b.category === 'Food & groceries');
  assert.strictEqual(b3.budgetStatus, 'exceeded');
  assert(b3.warningMessage.includes('Exceeded limit by 50'));

  console.log('  PASS Budget intelligence: on_track, approaching, and exceeded thresholds');
}

// 5. Month-over-Month Comparison
console.log('5. Testing Month-over-Month Comparisons...');
{
  const mockComparisonTxns = [
    // Previous month (2026-08)
    { id: 'p1', merchant: 'Rent', category: 'Home & bills', amount: -1500, date: '2026-08-01', method: 'Transfer' },
    { id: 'p2', merchant: 'Food', category: 'Food & groceries', amount: -400, date: '2026-08-10', method: 'Card' },
    { id: 'p3', merchant: 'Salary', category: 'Income', amount: 5000, date: '2026-08-15', method: 'Transfer' },
    // Current month (2026-09)
    { id: 'c1', merchant: 'Rent', category: 'Home & bills', amount: -1500, date: '2026-09-01', method: 'Transfer' },
    { id: 'c2', merchant: 'Food', category: 'Food & groceries', amount: -600, date: '2026-09-10', method: 'Card' },
    { id: 'c3', merchant: 'Salary', category: 'Income', amount: 5500, date: '2026-09-15', method: 'Transfer' },
  ];

  const comp = computeMonthComparison(mockComparisonTxns, '2026-09');
  assert.strictEqual(comp.hasPreviousData, true);
  assert.strictEqual(comp.previousExpenses, 1900);
  assert.strictEqual(comp.currentExpenses, 2100);
  assert.strictEqual(comp.expenseDelta, 200);
  // (200 / 1900) * 100 = +11%
  assert.strictEqual(comp.expenseChange.percent, 11);
  assert.strictEqual(comp.expenseChange.label, '+11%');

  // Income comparison: 5000 -> 5500 (+10%)
  assert.strictEqual(comp.incomeDelta, 500);
  assert.strictEqual(comp.incomeChange.percent, 10);

  // Top increase category: Food (+200)
  assert.strictEqual(comp.topIncrease.category, 'Food & groceries');
  assert.strictEqual(comp.topIncrease.delta, 200);

  console.log('  PASS Month-over-month comparisons with category shifts');
}

// 6. Savings Goals Insights
console.log('6. Testing Savings Goals Intelligence & Pacing...');
{
  const mockGoals = [
    { id: 'g1', name: 'Camera', target: 1200, saved: 600, date: '2026-12-15', icon: 'camera' },
    { id: 'g2', name: 'Trip', target: 5000, saved: 5000, date: '2026-10-01', icon: 'airplane' },
  ];

  const savings = computeSavingsInsights(mockGoals, '2026-09-19');
  assert.strictEqual(savings.totalSaved, 5600);
  assert.strictEqual(savings.totalTarget, 6200);
  assert.strictEqual(savings.overallPercentage, 90);
  assert.strictEqual(savings.completedCount, 1);
  assert.strictEqual(savings.activeCount, 1);

  const camera = savings.goals.find(g => g.name === 'Camera');
  assert.strictEqual(camera.remaining, 600);
  assert.strictEqual(camera.percentage, 50);
  assert.strictEqual(camera.isCompleted, false);
  // Dec 2026 is 3 months from Sep 2026. Required = 600 / 3 = 200/mo.
  assert.strictEqual(camera.monthsRemaining, 3);
  assert.strictEqual(camera.requiredMonthlySaving, 200);

  const trip = savings.goals.find(g => g.name === 'Trip');
  assert.strictEqual(trip.isCompleted, true);
  assert.strictEqual(trip.requiredMonthlySaving, 0);

  console.log('  PASS Savings goals metrics, completion, and required pacing');
}

// 7. Spending Trends without Fabricated Data
console.log('7. Testing Trend Data (Actual Stored Data Only)...');
{
  const mockTxns = [
    { id: '1', merchant: 'A', category: 'Food & groceries', amount: -100, date: '2026-09-02', method: 'Card' },
    { id: '2', merchant: 'B', category: 'Food & groceries', amount: -250, date: '2026-09-16', method: 'Card' },
  ];

  const trends = computeTrendData(mockTxns, 'month', '2026-09-19');
  assert.strictEqual(trends.length, 5); // 5 week buckets
  // W1 (Days 1-7) has 100
  assert.strictEqual(trends[0].expenses, 100);
  assert.strictEqual(trends[0].transactionCount, 1);
  // W2 (Days 8-14) has 0 (NEVER mock/fake numbers like 940)
  assert.strictEqual(trends[1].expenses, 0);
  assert.strictEqual(trends[1].transactionCount, 0);
  // W3 (Days 15-21) has 250
  assert.strictEqual(trends[2].expenses, 250);
  // W4 & W5 have 0
  assert.strictEqual(trends[3].expenses, 0);
  assert.strictEqual(trends[4].expenses, 0);

  console.log('  PASS Trend points derived strictly from actual transactions');
}

console.log('\nALL PHASE 4 CALCULATION TESTS PASSED SUCCESSFULLY!');

