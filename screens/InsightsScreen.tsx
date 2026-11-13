import React, { useState, useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFinance } from '../lib/FinanceContext';
import { Category, categoryMeta, money } from '../lib/data';
import {
  Action,
  Button,
  Card,
  Icon,
  PageHeading,
  Pill,
  Progress,
  Row,
  Screen,
  SectionHeading,
  T,
  CategoryIcon,
} from '../components/ui';
import {
  TimePeriod,
  computeCategoryBreakdown,
  computeMonthComparison,
  computePeriodMetrics,
  computeSavingsInsights,
  computeTrendData,
  getPeriodDateRange,
} from '../lib/insights';

export default function InsightsScreen() {
  const {
    colors,
    transactions,
    spent,
    income,
    budget,
    goals,
    setOverlay,
    pacePilot,
    openSpendLab,
    openPacePilot,
    activeMonth,
    width,
    wide,
    currencyConfig,
    formatMoney,
  } = useFinance();
  const navigation = useNavigation<any>();

  // Primary navigation tabs
  const [tab, setTab] = useState<'Spending' | 'Budgets' | 'Savings' | 'Compare'>('Spending');
  // Selectable time period for spending analytics
  const [period, setPeriod] = useState<TimePeriod>('month');
  // Selected chart slice (-1 for all/total)
  const [selectedPointIndex, setSelectedPointIndex] = useState<number>(-1);

  // Reference date anchored to latest transaction (or Sep 19, 2026 default)
  const referenceDate = useMemo(() => {
    return transactions[0]?.date || '2026-09-19';
  }, [transactions]);

  // Range and metrics for currently selected time period
  const periodRange = useMemo(() => {
    return getPeriodDateRange(period, referenceDate);
  }, [period, referenceDate]);

  const metrics = useMemo(() => {
    return computePeriodMetrics(transactions, period, referenceDate);
  }, [transactions, period, referenceDate]);

  // Actual trends from stored transactions (NEVER fabricated mock data)
  const trendPoints = useMemo(() => {
    return computeTrendData(transactions, period, referenceDate);
  }, [transactions, period, referenceDate]);

  // Category breakdown for selected period
  const categoryBreakdown = useMemo(() => {
    return computeCategoryBreakdown(transactions, budget, {
      start: periodRange.start,
      end: periodRange.end,
    });
  }, [transactions, budget, periodRange]);

  // Month-over-month comparison based on actual transactions
  const comparison = useMemo(() => {
    return computeMonthComparison(transactions, activeMonth);
  }, [transactions, activeMonth]);

  // Savings insights from actual goals
  const savingsInsights = useMemo(() => {
    return computeSavingsInsights(goals || [], referenceDate);
  }, [goals, referenceDate]);

  // Chart calculation values
  const maxTrendAmount = useMemo(() => {
    const values = trendPoints.map(p => p.expenses);
    const maxVal = values.length > 0 ? Math.max(...values) : 0;
    return Math.max(100, Math.ceil(maxVal * 1.15));
  }, [trendPoints]);

  const yLabels = useMemo(() => {
    return [
      maxTrendAmount,
      Math.round(maxTrendAmount * 0.67),
      Math.round(maxTrendAmount * 0.33),
    ];
  }, [maxTrendAmount]);

  const selectedPoint = selectedPointIndex >= 0 && selectedPointIndex < trendPoints.length
    ? trendPoints[selectedPointIndex]
    : null;

  const displayedSpent = selectedPoint ? selectedPoint.expenses : metrics.totalExpenses;
  const displayedIncome = selectedPoint ? selectedPoint.income : metrics.totalIncome;

  // Empty state check
  const hasNoTransactionsInPeriod = metrics.transactionCount === 0;

  // Periods options
  const periods: { id: TimePeriod; label: string }[] = [
    { id: 'month', label: 'This Month' },
    { id: 'lastMonth', label: 'Last Month' },
    { id: 'quarter', label: 'Quarter' },
    { id: 'year', label: 'Year' },
    { id: 'all', label: 'All Time' },
  ];

  /* -------------------------------------------------------------
   * 1. Spending Analytics & Rhythm Chart
   * ------------------------------------------------------------- */
  const chartSection = (
    <Card style={{ flex: 1.5, padding: 24 }}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <View>
          <T size={15} weight="700">Your spending rhythm</T>
          <T size={11} color={colors.secondary} style={{ marginTop: 2 }}>
            {periodRange.label} · {metrics.transactionCount} transactions
          </T>
        </View>

        {/* Period Selector Pills */}
        <Row style={{ gap: 4, backgroundColor: colors.surfaceAlt, padding: 3, borderRadius: 8 }}>
          {periods.map(p => (
            <Action
              key={p.id}
              label={`Filter by ${p.label}`}
              onPress={() => {
                setPeriod(p.id);
                setSelectedPointIndex(-1);
              }}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 6,
                backgroundColor: period === p.id ? colors.surface : 'transparent',
              }}
            >
              <T
                size={10}
                weight={period === p.id ? '700' : '500'}
                color={period === p.id ? colors.text : colors.secondary}
              >
                {p.label}
              </T>
            </Action>
          ))}
        </Row>
      </Row>

      {/* Main Metric Display */}
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 16 }}>
        <View>
          <T size={10} color={colors.secondary} weight="600" style={{ letterSpacing: 0.8 }}>
            {selectedPoint ? `${selectedPoint.label} SPENDING` : 'TOTAL SPENT IN PERIOD'}
          </T>
          <T size={34} weight="700" style={{ letterSpacing: -1.2, marginTop: 4 }}>
            {money(displayedSpent, 2)}
          </T>
        </View>

        {/* Net Savings & Income Info */}
        <View style={{ alignItems: 'flex-end' }}>
          <T size={10} color={colors.secondary}>Total income: {money(displayedIncome, 2)}</T>
          <T
            size={11}
            weight="600"
            color={displayedIncome - displayedSpent >= 0 ? colors.greenText : '#C96262'}
            style={{ marginTop: 2 }}
          >
            Net: {displayedIncome - displayedSpent >= 0 ? '+' : ''}
            {money(displayedIncome - displayedSpent, 2)}
          </T>
        </View>
      </Row>

      {/* Interactive Tooltip / Detail Strip */}
      <Row style={{ gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <Pill
          label={
            selectedPoint
              ? `${selectedPoint.label} (${selectedPoint.sublabel}): ${money(selectedPoint.expenses)} · ${selectedPoint.transactionCount} txns`
              : comparison.hasPreviousData && comparison.expenseChange.isValidBaseline
              ? `${comparison.expenseChange.label} vs last month`
              : 'Computed from real recorded transactions'
          }
          icon={selectedPoint ? 'information-circle-outline' : 'trending-down'}
        />
        {selectedPoint && (
          <Action
            label="Clear selection"
            onPress={() => setSelectedPointIndex(-1)}
            style={{ paddingHorizontal: 8, paddingVertical: 4 }}
          >
            <T size={10} color={colors.greenText} weight="600">Show all</T>
          </Action>
        )}
      </Row>

      {/* Chart visualization */}
      {hasNoTransactionsInPeriod ? (
        <View
          style={{
            height: 191,
            marginTop: 24,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.surfaceAlt,
            borderRadius: 12,
            padding: 20,
          }}
        >
          <Icon name="receipt-outline" size={32} color={colors.secondary} />
          <T size={13} weight="600" style={{ marginTop: 10 }}>No transactions recorded for this period</T>
          <T size={11} color={colors.secondary} style={{ textAlign: 'center', marginTop: 4 }}>
            Record an expense or income to populate your spending rhythm.
          </T>
          <View style={{ marginTop: 12 }}>
            <Button
              title="Add a transaction"
              icon="add"
              onPress={() => setOverlay({ type: 'add' })}
            />
          </View>
        </View>
      ) : (
        <View style={{ marginTop: 24, height: 191 }}>
          {/* Y-axis grid */}
          <View
            style={{
              position: 'absolute',
              inset: 0,
              justifyContent: 'space-between',
              paddingBottom: 25,
            }}
          >
            {yLabels.map(n => (
              <Row key={n} style={{ gap: width < 380 ? 6 : 10 }}>
                <T size={9} color={colors.muted} style={{ width: width < 380 ? 32 : 40, textAlign: 'right' }}>
                  {n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)}
                </T>
                <View style={{ flex: 1, height: 1, backgroundColor: colors.line }} />
              </Row>
            ))}
          </View>

          {/* Actual Bars */}
          <Row
            style={{
              height: '100%',
              paddingLeft: width < 380 ? 38 : 48,
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              gap: width < 380 ? 4 : 8,
            }}
          >
            {trendPoints.map((point, i) => {
              const isSelected = selectedPointIndex === i;
              const barHeight = Math.max(4, (point.expenses / maxTrendAmount) * 162);
              return (
                <Action
                  key={point.key}
                  label={`${point.label}, ${money(point.expenses)}`}
                  onPress={() => setSelectedPointIndex(isSelected ? -1 : i)}
                  style={{
                    flex: 1,
                    height: '100%',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                  }}
                >
                  <View
                    style={{
                      width: '68%',
                      maxWidth: width < 380 ? 40 : 54,
                      minWidth: 12,
                      height: barHeight,
                      backgroundColor: isSelected
                        ? colors.green
                        : point.expenses > 0
                        ? colors.chart
                        : colors.line,
                      borderTopLeftRadius: 6,
                      borderTopRightRadius: 6,
                    }}
                  />
                  <T
                    size={width < 380 ? 9 : 10}
                    weight={isSelected ? '700' : '500'}
                    color={isSelected ? colors.text : colors.secondary}
                    style={{ marginTop: 8 }}
                  >
                    {point.label}
                  </T>
                </Action>
              );
            })}
          </Row>
        </View>
      )}
    </Card>
  );

  /* -------------------------------------------------------------
   * 2. Budget Summary & PacePilot Daily Rhythm
   * ------------------------------------------------------------- */
  const budgetSummary = (
    <Card style={{ flex: 1, padding: 24 }}>
      <SectionHeading
        title="Room for what matters"
        action="Edit"
        onPress={() => setOverlay({ type: 'budget' })}
      />
      <T size={11} color={colors.secondary}>LEFT TO SPEND THIS MONTH</T>
      <T size={36} weight="700" color={colors.greenText} style={{ marginTop: 7, letterSpacing: -1.4 }}>
        {money(budget - spent)}
      </T>
      <Progress value={(spent / Math.max(budget, 1)) * 100} style={{ marginTop: 23 }} />
      <Row style={{ justifyContent: 'space-between', marginTop: 11 }}>
        <T size={10} color={colors.secondary}>{money(spent)} spent</T>
        <T size={10} color={colors.secondary}>{money(budget)} budget</T>
      </Row>

      {/* PacePilot live daily rhythm */}
      <View
        style={{
          backgroundColor: colors.surfaceAlt,
          padding: 16,
          borderRadius: 12,
          marginTop: 24,
        }}
      >
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Row style={{ gap: 8 }}>
            <Icon name="compass-outline" size={18} color={colors.greenText} />
            <T size={12} weight="700">PacePilot Daily Rhythm</T>
          </Row>
          <Action
            label="View PacePilot details"
            onPress={() => openPacePilot()}
            style={{ padding: 4 }}
          >
            <T size={10} weight="700" color={colors.greenText}>View details</T>
          </Action>
        </Row>
        <T size={11} color={colors.secondary} style={{ marginTop: 8, lineHeight: 19 }}>
          You have {money(pacePilot.recommendedDaily, 2)} a day safe to spend for the next{' '}
          {pacePilot.daysRemaining} days (with {money(pacePilot.committedUpcoming, 0)} protected in
          upcoming bills). A little intention goes a long way.
        </T>
        <Action
          label="Simulate in SpendLab"
          onPress={() => openSpendLab()}
          style={{ flexDirection: 'row', gap: 6, marginTop: 12, alignItems: 'center' }}
        >
          <T size={11} weight="700" color={colors.greenText}>Simulate a purchase in SpendLab</T>
          <Icon name="arrow-forward" size={13} color={colors.greenText} />
        </Action>
      </View>
    </Card>
  );

  /* -------------------------------------------------------------
   * 3. Monthly Comparisons (Current vs. Previous Month)
   * ------------------------------------------------------------- */
  const comparisonCard = (
    <Card style={{ padding: 24 }}>
      <SectionHeading
        title="Month-over-month comparison"
        caption={`${comparison.currentMonthLabel} compared to ${comparison.previousMonthLabel}`}
      />

      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, marginTop: 12 }}>
        {/* Expenses comparison */}
        <View style={{ flex: 1, backgroundColor: colors.surfaceAlt, padding: 16, borderRadius: 12 }}>
          <T size={10} color={colors.secondary} weight="600" style={{ letterSpacing: 0.6 }}>
            MONTHLY EXPENSES
          </T>
          <T size={22} weight="700" style={{ marginTop: 4 }}>
            {money(comparison.currentExpenses, 2)}
          </T>
          <Row style={{ gap: 6, marginTop: 6, alignItems: 'center' }}>
            <Icon
              name={
                comparison.expenseDelta > 0
                  ? 'arrow-up-circle-outline'
                  : comparison.expenseDelta < 0
                  ? 'arrow-down-circle-outline'
                  : 'remove-circle-outline'
              }
              size={14}
              color={comparison.expenseDelta > 0 ? '#C96262' : colors.greenText}
            />
            <T
              size={11}
              weight="600"
              color={comparison.expenseDelta > 0 ? '#C96262' : colors.greenText}
            >
              {comparison.expenseChange.isValidBaseline
                ? `${comparison.expenseChange.label} (${comparison.expenseDelta > 0 ? '+' : ''}${money(comparison.expenseDelta)})`
                : 'No prior baseline'}
            </T>
          </Row>
          <T size={10} color={colors.secondary} style={{ marginTop: 4 }}>
            Previous: {money(comparison.previousExpenses, 2)}
          </T>
        </View>

        {/* Income comparison */}
        <View style={{ flex: 1, backgroundColor: colors.surfaceAlt, padding: 16, borderRadius: 12 }}>
          <T size={10} color={colors.secondary} weight="600" style={{ letterSpacing: 0.6 }}>
            MONTHLY INCOME
          </T>
          <T size={22} weight="700" style={{ marginTop: 4 }}>
            {money(comparison.currentIncome, 2)}
          </T>
          <Row style={{ gap: 6, marginTop: 6, alignItems: 'center' }}>
            <Icon
              name={
                comparison.incomeDelta >= 0
                  ? 'arrow-up-circle-outline'
                  : 'arrow-down-circle-outline'
              }
              size={14}
              color={comparison.incomeDelta >= 0 ? colors.greenText : '#C96262'}
            />
            <T
              size={11}
              weight="600"
              color={comparison.incomeDelta >= 0 ? colors.greenText : '#C96262'}
            >
              {comparison.incomeChange.isValidBaseline
                ? `${comparison.incomeChange.label} (${comparison.incomeDelta >= 0 ? '+' : ''}${money(comparison.incomeDelta)})`
                : 'No prior baseline'}
            </T>
          </Row>
          <T size={10} color={colors.secondary} style={{ marginTop: 4 }}>
            Previous: {money(comparison.previousIncome, 2)}
          </T>
        </View>

        {/* Net Savings comparison */}
        <View style={{ flex: 1, backgroundColor: colors.surfaceAlt, padding: 16, borderRadius: 12 }}>
          <T size={10} color={colors.secondary} weight="600" style={{ letterSpacing: 0.6 }}>
            NET CASHFLOW
          </T>
          <T
            size={22}
            weight="700"
            color={comparison.currentNetSavings >= 0 ? colors.greenText : '#C96262'}
            style={{ marginTop: 4 }}
          >
            {comparison.currentNetSavings >= 0 ? '+' : ''}
            {money(comparison.currentNetSavings, 2)}
          </T>
          <Row style={{ gap: 6, marginTop: 6, alignItems: 'center' }}>
            <Icon
              name="swap-horizontal-outline"
              size={14}
              color={colors.secondary}
            />
            <T size={11} weight="600" color={colors.secondary}>
              {comparison.netSavingsChange.isValidBaseline
                ? `${comparison.netSavingsChange.label} delta`
                : 'First recorded period'}
            </T>
          </Row>
          <T size={10} color={colors.secondary} style={{ marginTop: 4 }}>
            Previous: {money(comparison.previousNetSavings, 2)}
          </T>
        </View>
      </View>

      {/* Major Category Shifts */}
      {comparison.categoryChanges.length > 0 && (
        <View style={{ marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderColor: colors.line }}>
          <T size={12} weight="700">Category variance</T>
          <Row style={{ flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {comparison.topIncrease && (
              <Pill
                label={`Top increase: ${comparison.topIncrease.category} (+${money(comparison.topIncrease.delta)})`}
                icon="trending-up"
                color="#BD4444"
                bg="#FCEDED"
              />
            )}
            {comparison.topDecrease && (
              <Pill
                label={`Top decrease: ${comparison.topDecrease.category} (${money(comparison.topDecrease.delta)})`}
                icon="trending-down"
                color="#087653"
                bg="#EAF5EF"
              />
            )}
            {!comparison.hasPreviousData && (
              <Pill
                label="Baseline establishes once historical records are added"
                icon="calendar-outline"
              />
            )}
          </Row>
        </View>
      )}
    </Card>
  );

  /* -------------------------------------------------------------
   * 4. Category Spending & Budget Intelligence Breakdown
   * ------------------------------------------------------------- */
  const breakdown = (
    <Card style={{ padding: 24 }}>
      <SectionHeading
        title={
          tab === 'Budgets'
            ? 'A plan for every category'
            : 'Where your money goes'
        }
        caption={
          tab === 'Budgets'
            ? 'Clear limits with explainable alert thresholds. Normal < 80%, Warning 80–100%, Exceeded > 100%.'
            : 'Category-wise spending, transaction counts, and average purchase amounts.'
        }
        action={tab === 'Budgets' ? 'Edit budget' : undefined}
        onPress={() => setOverlay({ type: 'budget' })}
      />

      {categoryBreakdown.filter(g => (tab === 'Budgets' ? true : g.amount > 0)).map((g, i) => {
        const meta = categoryMeta[g.category];
        const isOver = g.budgetStatus === 'exceeded';
        const isApproaching = g.budgetStatus === 'approaching';

        return (
          <View
            key={g.category}
            style={{
              paddingVertical: 16,
              borderTopWidth: i > 0 ? 1 : 0,
              borderColor: colors.line,
            }}
          >
            <Row style={{ gap: 12, alignItems: 'center' }}>
              <CategoryIcon category={g.category} size={38} />

              <View style={{ flex: 1 }}>
                <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Row style={{ gap: 8, alignItems: 'center' }}>
                    <T size={12} weight="600">{g.category}</T>
                    {tab === 'Budgets' && isOver && (
                      <View
                        style={{
                          backgroundColor: '#FDECEC',
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 4,
                        }}
                      >
                        <T size={9} weight="700" color="#BD4444">EXCEEDED</T>
                      </View>
                    )}
                    {tab === 'Budgets' && isApproaching && (
                      <View
                        style={{
                          backgroundColor: '#FEF6E7',
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                          borderRadius: 4,
                        }}
                      >
                        <T size={9} weight="700" color="#B87720">WARNING</T>
                      </View>
                    )}
                  </Row>

                  <T size={13} weight="700">
                    {money(g.amount, 2)}
                    {tab === 'Budgets' && (
                      <T size={10} color={colors.secondary}> / {money(g.budgetLimit)}</T>
                    )}
                  </T>
                </Row>

                {/* Subtitle with txn count and average */}
                <Row style={{ justifyContent: 'space-between', marginTop: 3 }}>
                  <T size={10} color={colors.secondary}>
                    {g.transactionCount} {g.transactionCount === 1 ? 'txn' : 'txns'} · Avg {money(g.averageSpend, 2)}
                  </T>
                  <T size={10} color={colors.secondary}>
                    {tab === 'Budgets'
                      ? `${g.budgetPercentage}% of limit`
                      : `${g.percentage}% of spending`}
                  </T>
                </Row>

                <Progress
                  value={
                    tab === 'Budgets'
                      ? (g.amount / Math.max(g.budgetLimit, 1)) * 100
                      : (g.amount / Math.max(spent, 1)) * 100
                  }
                  color={
                    tab === 'Budgets'
                      ? isOver
                        ? '#BD4444'
                        : isApproaching
                        ? '#D9943B'
                        : colors.green
                      : meta.color
                  }
                  height={5}
                  style={{ marginTop: 8 }}
                />
              </View>

              {/* Status and Action Buttons */}
              <View style={{ alignItems: 'flex-end', minWidth: 100 }}>
                {tab === 'Budgets' ? (
                  <View style={{ alignItems: 'flex-end' }}>
                    <T
                      size={11}
                      weight="600"
                      color={isOver ? '#BD4444' : isApproaching ? '#B87720' : colors.greenText}
                    >
                      {money(Math.abs(g.remainingBudget))} {isOver ? 'over' : 'left'}
                    </T>
                    <Action
                      label={`Simulate ${g.category} purchase`}
                      onPress={() => openSpendLab({ category: g.category })}
                      style={{ marginTop: 4, padding: 2 }}
                    >
                      <T size={9} color={colors.greenText} weight="700">Simulate</T>
                    </Action>
                  </View>
                ) : (
                  <T size={11} color={colors.secondary}>
                    {g.percentage}% of total
                  </T>
                )}
              </View>
            </Row>

            {/* Explainable rule note if approaching or exceeded */}
            {tab === 'Budgets' && g.warningMessage && (isOver || isApproaching) && (
              <View
                style={{
                  backgroundColor: isOver ? '#FFF5F5' : '#FFFCF5',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 6,
                  marginTop: 8,
                  marginLeft: 50,
                }}
              >
                <T size={10} color={isOver ? '#A83232' : '#9E691A'}>
                  {g.warningMessage}
                </T>
              </View>
            )}
          </View>
        );
      })}
    </Card>
  );

  /* -------------------------------------------------------------
   * 5. Savings Goals Intelligence Section
   * ------------------------------------------------------------- */
  const savingsSection = (
    <Card style={{ padding: 24 }}>
      <SectionHeading
        title="Savings goals & progress"
        caption="Actual goal progress based on your funded allocations. Never invented."
        action="New goal"
        onPress={() => setOverlay({ type: 'goal' })}
      />

      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
        <View>
          <T size={10} color={colors.secondary} weight="600">TOTAL SAVINGS ALLOCATED</T>
          <T size={32} weight="700" style={{ letterSpacing: -1, marginTop: 4 }}>
            {money(savingsInsights.totalSaved)}
            <T size={14} color={colors.secondary}> / {money(savingsInsights.totalTarget)}</T>
          </T>
        </View>

        <View style={{ minWidth: 200, flex: wide ? 0.4 : 1 }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <T size={11} weight="600">Overall completion</T>
            <T size={11} weight="700" color={colors.greenText}>{savingsInsights.overallPercentage}%</T>
          </Row>
          <Progress value={savingsInsights.overallPercentage} height={7} />
          {savingsInsights.monthlyTotalRequired > 0 && (
            <T size={10} color={colors.secondary} style={{ marginTop: 6 }}>
              Pacing recommendation: {money(savingsInsights.monthlyTotalRequired)}/month total to reach targets.
            </T>
          )}
        </View>
      </Row>

      {/* Goal Cards */}
      <View style={{ marginTop: 24, gap: 14 }}>
        {savingsInsights.goals.map(g => (
          <View
            key={g.id}
            style={{
              padding: 16,
              borderRadius: 12,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View>
                <T size={14} weight="700">{g.name}</T>
                <T size={11} color={colors.secondary} style={{ marginTop: 2 }}>
                  Target date: {g.targetDateLabel} · {g.monthsRemaining} {g.monthsRemaining === 1 ? 'month' : 'months'} remaining
                </T>
              </View>
              <Pill
                label={g.isCompleted ? 'Completed' : `${g.percentage}%`}
                icon={g.isCompleted ? 'checkmark-circle' : 'flag-outline'}
                color={g.isCompleted ? colors.greenText : undefined}
                bg={g.isCompleted ? colors.mint : undefined}
              />
            </Row>

            <Progress value={g.percentage} height={6} style={{ marginTop: 12 }} />

            <Row style={{ justifyContent: 'space-between', marginTop: 10, alignItems: 'center' }}>
              <View>
                <T size={11} weight="700">
                  {money(g.saved)} <T size={10} color={colors.secondary}>saved of {money(g.target)}</T>
                </T>
                {!g.isCompleted && (
                  <T size={10} color={colors.secondary} style={{ marginTop: 2 }}>
                    Target pace: {money(g.requiredMonthlySaving)}/mo needed to hit date
                  </T>
                )}
              </View>

              <Action
                label={`Contribute to ${g.name}`}
                onPress={() => {
                  const targetGoal = (goals || []).find(item => item.id === g.id);
                  if (targetGoal) setOverlay({ type: 'fund', goal: targetGoal });
                }}
                style={{
                  backgroundColor: colors.surface,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <T size={10} weight="700" color={colors.greenText}>Add savings</T>
              </Action>
            </Row>
          </View>
        ))}
      </View>
    </Card>
  );

  /* -------------------------------------------------------------
   * 6. Contextual Assistant & Decision Guidance
   * ------------------------------------------------------------- */
  const aiNudge = (
    <Card style={{ padding: 22, backgroundColor: colors.mint }}>
      <Row style={{ alignItems: 'center' }}>
        <Icon name="sparkles-outline" color={colors.greenText} size={24} />
        <View style={{ flex: 1, paddingHorizontal: 10 }}>
          <T size={13} weight="700">Turn an insight into your next good decision.</T>
          <T size={11} color={colors.secondary} style={{ marginTop: 3 }}>
            FinX can help you find breathing room or simulate purchase affordability.
          </T>
        </View>
        <Action
          label="Ask FinX about spending"
          onPress={() => navigation.navigate('FinX AI', { prompt: 'Where could I cut back on spending?' })}
        >
          <Icon name="arrow-forward-circle-outline" size={29} color={colors.greenText} />
        </Action>
      </Row>
    </Card>
  );

  return (
    <Screen
      sections={[
        <PageHeading
          eyebrow="CLARITY, NOT COMPLEXITY"
          title="Make sense of your money."
          subtitle="Understand your patterns. Build a little more confidence."
          action={
            wide ? (
              <Button
                secondary
                icon="options-outline"
                title="Manage budget"
                onPress={() => setOverlay({ type: 'budget' })}
              />
            ) : undefined
          }
        />,

        /* Primary Section Tabs */
        <Row style={{ gap: 4, alignSelf: 'flex-start', padding: 4, backgroundColor: colors.line, borderRadius: 10 }}>
          {(['Spending', 'Budgets', 'Savings', 'Compare'] as const).map(t => (
            <Action
              key={t}
              label={`Show ${t} insights`}
              onPress={() => setTab(t)}
              style={{
                paddingHorizontal: 18,
                paddingVertical: 9,
                backgroundColor: t === tab ? colors.surface : 'transparent',
                borderRadius: 7,
              }}
            >
              <T size={12} weight={t === tab ? '700' : '500'} color={t === tab ? colors.text : colors.secondary}>
                {t}
              </T>
            </Action>
          ))}
        </Row>,

        /* Responsive Layout depending on active tab */
        tab === 'Spending' ? (
          <>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
              {chartSection}
              {budgetSummary}
            </View>
            {comparisonCard}
            {breakdown}
          </>
        ) : tab === 'Budgets' ? (
          <>
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
              {budgetSummary}
              {chartSection}
            </View>
            {breakdown}
          </>
        ) : tab === 'Savings' ? (
          <>
            {savingsSection}
            {budgetSummary}
          </>
        ) : (
          <>
            {comparisonCard}
            <View style={{ flexDirection: wide ? 'row' : 'column', gap: 20 }}>
              {chartSection}
              {budgetSummary}
            </View>
          </>
        ),

        aiNudge,
      ]}
    />
  );
}
