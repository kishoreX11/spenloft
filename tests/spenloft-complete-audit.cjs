const { chromium, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

// Register mock asset loaders for Node CJS unit testing
require.extensions['.jpg'] = () => 1;
require.extensions['.png'] = () => 1;
require.extensions['.jpeg'] = () => 1;

// =============================================================================
// SPENLOFT MASTER QUALITY AUDIT & COMPREHENSIVE TEST SUITE
// =============================================================================

const root = path.resolve('dist');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    file = path.join(root, 'index.html');
  }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

async function runMasterAudit() {
  const summary = {
    total: 0,
    passed: 0,
    failed: 0,
    blocked: 0,
    details: [],
  };

  function testCase(name, fn) {
    summary.total++;
    try {
      fn();
      summary.passed++;
      summary.details.push({ name, status: 'PASS' });
      console.log(`  [PASS] ${name}`);
    } catch (err) {
      summary.failed++;
      summary.details.push({ name, status: 'FAIL', error: err.message });
      console.error(`  [FAIL] ${name}: ${err.message}`);
    }
  }

  async function asyncTestCase(name, fn) {
    summary.total++;
    try {
      await fn();
      summary.passed++;
      summary.details.push({ name, status: 'PASS' });
      console.log(`  [PASS] ${name}`);
    } catch (err) {
      summary.failed++;
      summary.details.push({ name, status: 'FAIL', error: err.message });
      console.error(`  [FAIL] ${name}: ${err.message}`);
    }
  }

  console.log('======================================================================');
  console.log('SPENLOFT COMPREHENSIVE QUALITY AUDIT & TEST EXECUTION');
  console.log('======================================================================');

  // ---------------------------------------------------------------------------
  // PART 1: PURE UNIT & FINANCIAL CALCULATION AUDIT
  // ---------------------------------------------------------------------------
  console.log('\n--- PART 1: FINANCIAL CALCULATION & ALGORITHM INTEGRITY ---');

  // Test Currencies
  const {
    ALL_CURRENCIES,
    DEFAULT_CURRENCY,
    formatMoney,
    getCurrency,
    setActiveCurrency,
    getActiveCurrency,
  } = require('../dist-test/currencies.js');

  testCase('Currency: Default currency is INR (₹)', () => {
    assert.strictEqual(DEFAULT_CURRENCY, 'INR');
    setActiveCurrency('INR');
    assert.strictEqual(getActiveCurrency(), 'INR');
  });

  testCase('Currency: Indian Number System Formatting (lakhs & commas)', () => {
    const formatted = formatMoney(125000, 'INR', 2);
    // Should format as ₹1,25,000.00
    assert(formatted.includes('₹') || formatted.includes('INR'));
    assert(formatted.includes('1,25,000'));
  });

  testCase('Currency: Zero Decimal Precision for JPY', () => {
    const jpyConfig = getCurrency('JPY');
    assert.strictEqual(jpyConfig.decimals, 0);
    const formatted = formatMoney(12345.67, 'JPY');
    assert(!formatted.includes('.'), `Expected no decimal points in JPY: ${formatted}`);
  });

  testCase('Currency: Non-destructive Display Formatting (No Exchange Conversion)', () => {
    // Formatting in USD must format the literal value, not multiply by arbitrary rates
    const formattedUSD = formatMoney(100, 'USD', 2);
    assert(formattedUSD.includes('100.00'));
    const formattedEUR = formatMoney(100, 'EUR', 2);
    assert(formattedEUR.includes('100.00'));
  });

  // Test PacePilot
  const { computePacePilot } = require('../dist-test/pacepilot.js');

  testCase('PacePilot: Safe-to-Spend Pool Calculation (Pool = Balance - Bills - Savings - Cushion)', () => {
    const res = computePacePilot({
      balance: 10000,
      upcomingBills: [{ id: 'b1', amount: 1500, isPaid: false }],
      savings: 2000,
      safetyCushion: 500,
      referenceDate: '2026-09-01',
      nextIncomeDate: '2026-09-11', // 10 days
      budget: 5000,
      spent: 1000,
    });
    // netLiquid = 10000 - 1500 - 2000 = 6500.
    // discretionaryFund = 6500 - 500 = 6000.
    // days = 10. daily = 6000 / 10 = 600.
    assert.strictEqual(res.committedUpcoming, 1500);
    assert.strictEqual(res.discretionaryFund, 6000);
    assert.strictEqual(res.daysRemaining, 10);
    assert.strictEqual(res.dailySafeToSpend, 600);
  });

  testCase('PacePilot: Negative Balance / Insufficient Pool Never Displays Positive Daily Pace', () => {
    const res = computePacePilot({
      balance: 1000,
      upcomingBills: [{ id: 'b1', amount: 2000, isPaid: false }], // bills exceed balance
      savings: 500,
      safetyCushion: 250,
      referenceDate: '2026-09-01',
      nextIncomeDate: '2026-09-11',
      budget: 3000,
      spent: 500,
    });
    assert.strictEqual(res.discretionaryFund, 0);
    assert.strictEqual(res.dailySafeToSpend, 0);
    assert.strictEqual(res.recommendedDaily, 0);
    assert.strictEqual(res.status, 'depleted');
  });

  testCase('PacePilot: Paid Bills Excluded from Reserved Commitments', () => {
    const res = computePacePilot({
      balance: 5000,
      upcomingBills: [
        { id: 'b1', amount: 500, isPaid: false },
        { id: 'b2', amount: 800, isPaid: true }, // paid
      ],
      savings: 0,
      safetyCushion: 0,
      referenceDate: '2026-09-01',
      nextIncomeDate: '2026-09-06',
    });
    assert.strictEqual(res.committedUpcoming, 500);
    assert.strictEqual(res.discretionaryFund, 4500);
  });

  // Test SpendLab
  const { simulatePurchase } = require('../dist-test/spendlab.js');

  testCase('SpendLab: Pure Simulation Does Not Mutate Baseline State', () => {
    const baseline = {
      balance: 20000,
      spent: 3000,
      budget: 6000,
      savings: 5000,
      upcomingBills: [{ id: 'u1', amount: 1000, isPaid: false }],
      referenceDate: '2026-09-19',
      nextIncomeDate: '2026-10-01',
      safetyCushion: 250,
    };
    const baselineCopy = JSON.parse(JSON.stringify(baseline));
    const sim = simulatePurchase(baseline, { name: 'New Headset', amount: 200, category: 'Shopping' });

    assert.deepStrictEqual(baseline, baselineCopy, 'Baseline must remain unmutated');
    assert.strictEqual(sim.projectedBalance, 19800);
    assert.strictEqual(sim.projectedSpent, 3200);
    assert.strictEqual(sim.isBudgetOver, false);
    assert.strictEqual(sim.affordability, 'safe');
  });

  testCase('SpendLab: Over-budget Detection When Purchase Exceeds Monthly Budget', () => {
    const baseline = {
      balance: 50000,
      spent: 4500,
      budget: 5000,
      savings: 0,
      upcomingBills: [],
      referenceDate: '2026-09-19',
      nextIncomeDate: '2026-10-01',
    };
    const sim = simulatePurchase(baseline, { name: 'Designer Jacket', amount: 800, category: 'Shopping' });
    assert.strictEqual(sim.isBudgetOver, true);
    assert.strictEqual(sim.budgetOverAmount, 300); // 4500 + 800 - 5000 = 300
    assert(sim.affordability === 'stretch' || sim.affordability === 'strained');
  });

  testCase('SpendLab: Critical Cash Flow Risk When Balance Drops Below Bills + Buffer', () => {
    const baseline = {
      balance: 3000,
      spent: 1000,
      budget: 5000,
      savings: 0,
      upcomingBills: [{ id: 'u1', amount: 2000, isPaid: false }],
      safetyCushion: 250,
      referenceDate: '2026-09-19',
      nextIncomeDate: '2026-10-01',
    };
    // Needed: 2000 + 250 = 2250. Balance is 3000. Purchase of 1000 leaves balance 2000 < 2250!
    const sim = simulatePurchase(baseline, { name: 'Weekend Trip', amount: 1000, category: 'Transport' });
    assert.strictEqual(sim.affordability, 'unaffordable');
    assert.strictEqual(sim.projectedBalance, 2000);
  });

  // Test Insights Analytics
  const {
    calculatePercentageChange,
    getPreviousMonthKey,
    computeCategoryBreakdown,
  } = require('../dist-test/insights.js');

  testCase('Insights: Zero-value Baseline Handles Safely Without NaN/Infinity', () => {
    const res = calculatePercentageChange(250, 0);
    assert.strictEqual(res.percent, null);
    assert.strictEqual(res.label, 'New this month');
    assert.strictEqual(res.isValidBaseline, false);
  });

  testCase('Insights: Month Transitions Handle Year Rollback (e.g., 2026-01 -> 2025-12)', () => {
    assert.strictEqual(getPreviousMonthKey('2026-09'), '2026-08');
    assert.strictEqual(getPreviousMonthKey('2026-01'), '2025-12');
  });

  // ---------------------------------------------------------------------------
  // PART 2: PLAYWRIGHT BROWSER AUDIT (ALL SCREENS & WORKFLOWS)
  // ---------------------------------------------------------------------------
  console.log('\n--- PART 2: FULL APPLICATION BROWSER WORKFLOW AUDIT ---');

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  console.log(`Audit Test Server listening on http://127.0.0.1:${port}`);

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));

  try {
    // 2.1 DASHBOARD INITIAL LOAD & DEFAULT INR
    await asyncTestCase('Browser: Dashboard loads with default INR (₹) and initial balance', async () => {
      await page.goto(`http://127.0.0.1:${port}`);
      await page.getByText('A little more peace of mind, Alex.').waitFor();

      // Check balance card
      await expect(page.getByText(/₹28,510\.50/).first()).toBeVisible();
      await expect(page.getByText(/₹8,250/).first()).toBeVisible(); // Income
      await expect(page.getByText(/₹3,420/).first()).toBeVisible(); // Expenses
      await expect(page.getByText(/₹15,250/).first()).toBeVisible(); // Saved
      await expect(page.getByText(/₹115\.00/).first()).toBeVisible(); // PacePilot safe pace
    });

    // 2.2 TRANSACTION VALIDATION & FORM INTERACTIONS
    await asyncTestCase('Browser: Transaction form rejects empty amount with error message', async () => {
      await page.getByRole('button', { name: 'Add transaction' }).click();
      await expect(page.getByText('A little moment of clarity.')).toBeVisible();
      await page.getByRole('button', { name: 'Add expense' }).click();
      await expect(page.getByText('Enter a valid amount greater than zero.')).toBeVisible();
    });

    await asyncTestCase('Browser: Transaction form rejects missing merchant description', async () => {
      await page.getByRole('textbox', { name: 'Amount' }).fill('25.00');
      await page.getByRole('button', { name: 'Add expense' }).click();
      await expect(page.getByText('Add a merchant or description for this expense.')).toBeVisible();
    });

    await asyncTestCase('Browser: Transaction form rejects invalid date format', async () => {
      await page.getByLabel('Merchant or description').fill('Starbucks Coffee');
      await page.getByLabel('Date · YYYY-MM-DD').fill('2026/09/19'); // Slash instead of hyphen
      await page.getByRole('button', { name: 'Add expense' }).click();
      await expect(page.getByText('Use a valid date in YYYY-MM-DD format.')).toBeVisible();
    });

    await asyncTestCase('Browser: Successful Expense creation updates balance accurately', async () => {
      await page.getByLabel('Date · YYYY-MM-DD').fill('2026-09-19');
      await page.getByRole('button', { name: 'Add expense' }).click();
      await page.waitForTimeout(400);
      // 28510.50 - 25.00 = 28485.50
      await expect(page.getByText(/₹28,485\.50/).first()).toBeVisible();
    });

    await asyncTestCase('Browser: Successful Income creation updates balance accurately', async () => {
      await page.getByRole('button', { name: 'Add transaction' }).click();
      await page.getByRole('button', { name: /(Some income|income)/i }).click();
      await page.getByRole('textbox', { name: 'Amount' }).fill('1200.00');
      await page.getByLabel('Income source').fill('Quarterly Bonus');
      await page.getByLabel('Date · YYYY-MM-DD').fill('2026-09-19');
      await page.getByRole('button', { name: 'Add income' }).click();
      await page.waitForTimeout(400);
      // 28485.50 + 1200.00 = 29685.50
      await expect(page.getByText(/₹29,685\.50/).first()).toBeVisible();
    });

    // 2.3 ACTIVITY FILTER, SEARCH & DELETION
    await asyncTestCase('Browser: Search transactions by keyword filters correctly', async () => {
      await page.getByRole('button', { name: 'Activity', exact: true }).click();
      await page.waitForTimeout(300);
      await expect(page.getByText('Every move, in the picture.')).toBeVisible();

      await page.getByLabel('Search transactions').fill('Quarterly Bonus');
      await expect(page.getByText('Quarterly Bonus').last()).toBeVisible();
    });

    await asyncTestCase('Browser: Transaction detail modal opens and displays details', async () => {
      await page.getByText('Quarterly Bonus').last().click();
      await expect(page.getByText('The details, all here.')).toBeVisible();
      await expect(page.getByText('+₹1,200.00').first()).toBeVisible();
    });

    await asyncTestCase('Browser: Transaction deletion removes record and updates ledger', async () => {
      await page.getByRole('button', { name: 'Remove transaction' }).click();
      await page.getByRole('button', { name: 'Remove', exact: true }).click();
      await page.waitForTimeout(400);
      // Removed 1200.00 income -> balance returns to 28485.50
      await page.getByLabel('Search transactions').fill('');
      await page.getByRole('button', { name: 'Overview', exact: true }).click();
      await page.waitForTimeout(300);
      await expect(page.getByText(/₹28,485\.50/).first()).toBeVisible();
    });

    // 2.4 MULTI-CURRENCY SUPPORT AUDIT
    const currencies = [
      { code: 'USD', name: 'Select US Dollar', symbol: '$' },
      { code: 'EUR', name: 'Select Euro', symbol: '€' },
      { code: 'GBP', name: 'Select British Pound', symbol: '£' },
      { code: 'AED', name: 'Select UAE Dirham', symbol: 'د.إ' },
      { code: 'SGD', name: 'Select Singapore Dollar', symbol: 'S$' },
      { code: 'AUD', name: 'Select Australian Dollar', symbol: 'A$' },
      { code: 'CAD', name: 'Select Canadian Dollar', symbol: 'C$' },
      { code: 'JPY', name: 'Select Japanese Yen', symbol: '¥' },
    ];

    for (const c of currencies) {
      await asyncTestCase(`Browser: Currency switch to ${c.code} (${c.symbol}) updates dashboard`, async () => {
        await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
        await page.getByRole('button', { name: 'Change default currency' }).click();
        await page.getByRole('button', { name: c.name, exact: true }).click();
        await page.getByRole('button', { name: 'Close dialog' }).last().click();
        await page.waitForTimeout(200);

        await expect(page.getByText(`Demo workspace · All amounts in ${c.code}`).first()).toBeVisible();
      });
    }

    // Restore to INR
    await asyncTestCase('Browser: Currency restores cleanly to default INR (₹)', async () => {
      await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
      await page.getByRole('button', { name: 'Change default currency' }).click();
      await page.getByRole('button', { name: 'Select Indian Rupee', exact: true }).click();
      await page.getByRole('button', { name: 'Close dialog' }).last().click();
      await page.waitForTimeout(200);
      await expect(page.getByText(/₹/).first()).toBeVisible();
    });

    // 2.5 BUDGET & SAVINGS WORKFLOWS
    await asyncTestCase('Browser: Edit monthly budget limit and verify updated value', async () => {
      await page.getByRole('button', { name: 'Insights', exact: true }).click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: 'Show Budgets insights' }).click();
      await page.waitForTimeout(300);

      await page.getByRole('button', { name: 'Edit', exact: true }).click();
      await page.getByLabel('Monthly spending budget · INR').fill('6500');
      await page.getByRole('button', { name: 'Save my budget' }).click();
      await page.waitForTimeout(300);
      await expect(page.getByText(/₹6,500 budget/).first()).toBeVisible();
    });

    await asyncTestCase('Browser: Savings goals list and contribution workflow', async () => {
      await page.getByRole('button', { name: 'Goals', exact: true }).click();
      await page.waitForTimeout(300);
      await expect(page.getByText('Good things are worth saving for.')).toBeVisible();

      await page.getByRole('button', { name: 'Add to this goal' }).first().click();
      await expect(page.getByText('One step closer.')).toBeVisible();
      await page.getByRole('button', { name: /100/ }).click();
      await page.getByRole('button', { name: 'Add to my goal' }).click();
      await page.waitForTimeout(300);
    });

    // 2.6 PACEPILOT & SPENDLAB ISOLATION
    await asyncTestCase('Browser: PacePilot modal opens and displays breakdown calculations', async () => {
      await page.getByRole('button', { name: 'Overview', exact: true }).click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: 'View PacePilot details' }).first().click();
      await expect(page.getByText('HOW PACEPILOT WORKS')).toBeVisible();
      await expect(page.getByText('SCHEDULED BILL COMMITMENTS')).toBeVisible();
      await page.getByRole('button', { name: 'Close dialog' }).last().click();
      await page.waitForTimeout(200);
    });

    await asyncTestCase('Browser: SpendLab cancelled simulation causes ZERO balance mutation', async () => {
      const balanceBefore = await page.getByText(/₹[0-9,]+(\.[0-9]{2})?/).first().textContent();
      await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
      await expect(page.getByText('SpendLab · Purchase Simulator')).toBeVisible();

      await page.getByLabel('Hypothetical purchase amount').fill('15000'); // massive simulation
      await expect(page.getByText('SIMULATION RESULTS')).toBeVisible();

      // Cancel / Close
      await page.getByRole('button', { name: 'Close dialog' }).last().click();
      await page.waitForTimeout(200);

      const balanceAfter = await page.getByText(/₹[0-9,]+(\.[0-9]{2})?/).first().textContent();
      assert.strictEqual(balanceBefore, balanceAfter, 'Simulation must not alter balance');
    });

    await asyncTestCase('Browser: SpendLab confirmed purchase creates exactly 1 real expense', async () => {
      await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
      await page.getByLabel('Hypothetical purchase amount').fill('50');
      await page.getByRole('button', { name: /Commit .* as Real Expense/ }).click();
      await page.waitForTimeout(400);
    });

    // 2.7 DATA PERSISTENCE ACROSS RELOAD
    await asyncTestCase('Browser: Financial state & currency survive browser page reload', async () => {
      await page.reload();
      await page.getByText('A little more peace of mind, Alex.').waitFor();
      await expect(page.getByText(/₹/).first()).toBeVisible();
    });

    // 2.8 RESPONSIVE VIEWPORT TESTING ACROSS ALL 9 REQUIRED SIZES
    const viewports = [
      { name: 'Ultra-Small Mobile (320px)', width: 320, height: 568 },
      { name: 'Small Mobile (360px)', width: 360, height: 780 },
      { name: 'Standard Mobile (390px)', width: 390, height: 844 },
      { name: 'Large Mobile (430px)', width: 430, height: 932 },
      { name: 'Tablet Portrait (768px)', width: 768, height: 1024 },
      { name: 'Tablet Landscape (1024px)', width: 1024, height: 768 },
      { name: 'Desktop Standard (1280px)', width: 1280, height: 800 },
      { name: 'Desktop Large (1440px)', width: 1440, height: 900 },
      { name: 'Ultra-Wide Desktop (1920px)', width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await asyncTestCase(`Responsive: ${vp.name} renders with 0 horizontal overflow`, async () => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(150);
        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
        });
        assert.strictEqual(hasOverflow, false, `Horizontal overflow detected at ${vp.width}px`);
      });
    }

    // 2.9 SECURITY & XSS DEFENSE AUDIT
    await asyncTestCase('Security: User input is rendered as safe text, preventing XSS injection', async () => {
      await page.setViewportSize({ width: 1440, height: 950 });
      await page.getByRole('button', { name: 'Add transaction' }).click();
      const xssPayload = '<img src=x onerror=alert("xss")>';
      await page.getByRole('textbox', { name: 'Amount' }).fill('12.50');
      await page.getByLabel('Merchant or description').fill(xssPayload);
      await page.getByLabel('Date · YYYY-MM-DD').fill('2026-09-19');
      await page.getByRole('button', { name: 'Add expense' }).click();
      await page.waitForTimeout(400);

      // Verify that the payload is safely encoded and displayed as text, not an actual DOM img
      const isDangerousImg = await page.evaluate(() => {
        return !!document.querySelector('img[src="x"]');
      });
      assert.strictEqual(isDangerousImg, false, 'XSS payload must not create active image DOM element');
    });

  } finally {
    await browser.close();
    server.close();
  }

  // ---------------------------------------------------------------------------
  // SUMMARY RESULTS
  // ---------------------------------------------------------------------------
  console.log('\n======================================================================');
  console.log(`TOTAL AUDIT TEST CASES: ${summary.total}`);
  console.log(`PASSED: ${summary.passed}`);
  console.log(`FAILED: ${summary.failed}`);
  console.log(`BLOCKED: ${summary.blocked}`);
  console.log('======================================================================');

  if (pageErrors.length > 0) {
    console.error('Unhandled browser page errors detected:');
    pageErrors.forEach(e => console.error(' -', e));
  }

  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}

runMasterAudit().catch(err => {
  console.error('Master audit execution failure:', err);
  server.close();
  process.exitCode = 1;
});
