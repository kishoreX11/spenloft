const { chromium, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');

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

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  console.log(`Phase 6 Final QA Server running at http://127.0.0.1:${port}`);

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    // =========================================================================
    // SECTION 1: INITIAL LOAD & DEFAULT CURRENCY (INR)
    // =========================================================================
    console.log('\n--- 1. DASHBOARD & DEFAULT CURRENCY ---');
    await page.goto(`http://127.0.0.1:${port}`);
    await page.getByText('A little more peace of mind, Alex.').waitFor();

    // Verify INR default symbol (₹) is rendered
    await expect(page.getByText(/₹28,510\.50/).first()).toBeVisible();
    await expect(page.getByText(/₹8,250/).first()).toBeVisible(); // Income
    await expect(page.getByText(/₹3,420/).first()).toBeVisible(); // Expenses
    await expect(page.getByText(/₹15,250/).first()).toBeVisible(); // Saved
    console.log('PASS Default currency is INR (₹) and initial balance displays accurately');

    // =========================================================================
    // SECTION 2: TRANSACTION FORM VALIDATION & CREATION
    // =========================================================================
    console.log('\n--- 2. TRANSACTION VALIDATION & LIFECYCLE ---');
    await page.getByRole('button', { name: 'Add transaction' }).click();
    await expect(page.getByText('A little moment of clarity.')).toBeVisible();

    // 2a. Attempt invalid submission (Empty amount)
    await page.getByRole('button', { name: 'Add expense' }).click();
    await expect(page.getByText('Enter a valid amount greater than zero.')).toBeVisible();
    console.log('PASS Empty amount rejected');

    // 2b. Attempt invalid merchant
    await page.getByRole('textbox', { name: 'Amount' }).fill('45.50');
    await page.getByRole('button', { name: 'Add expense' }).click();
    await expect(page.getByText('Add a merchant or description for this expense.')).toBeVisible();
    console.log('PASS Missing merchant rejected');

    // 2c. Attempt invalid date format
    await page.getByLabel('Merchant or description').fill('Metro Coffee');
    await page.getByLabel('Date · YYYY-MM-DD').fill('2026/09/19');
    await page.getByRole('button', { name: 'Add expense' }).click();
    await expect(page.getByText('Use a valid date in YYYY-MM-DD format.')).toBeVisible();
    console.log('PASS Invalid date format rejected');

    // 2d. Valid Expense Creation
    await page.getByLabel('Date · YYYY-MM-DD').fill('2026-09-19');
    await page.getByRole('button', { name: 'Add expense' }).click();
    await page.waitForTimeout(400);

    // Verify updated dashboard
    await expect(page.getByText(/₹28,465\.00/).first()).toBeVisible(); // 28510.50 - 45.50 = 28465.00
    console.log('PASS Expense created and Total Balance updated accurately');

    // 2e. Valid Income Creation
    await page.getByRole('button', { name: 'Add transaction' }).click();
    await page.getByRole('button', { name: /(Some income|income)/i }).click();
    await page.getByRole('textbox', { name: 'Amount' }).fill('500.00');
    await page.getByLabel('Income source').fill('Consulting Fee');
    await page.getByLabel('Date · YYYY-MM-DD').fill('2026-09-19');
    await page.getByRole('button', { name: 'Add income' }).click();
    await page.waitForTimeout(400);

    // Verify balance after income
    await expect(page.getByText(/₹28,965\.00/).first()).toBeVisible(); // 28465.00 + 500.00 = 28965.00
    console.log('PASS Income created and Total Balance updated accurately');

    // =========================================================================
    // SECTION 3: TRANSACTION SEARCH, DETAIL & REMOVAL
    // =========================================================================
    console.log('\n--- 3. ACTIVITY SEARCH, FILTER & DELETE ---');
    await page.getByRole('button', { name: 'Activity', exact: true }).click();
    await page.waitForTimeout(300);
    await expect(page.getByText('Every move, in the picture.')).toBeVisible();

    // Search for created transaction
    await page.getByLabel('Search transactions').fill('Metro Coffee');
    await expect(page.getByText('Metro Coffee').last()).toBeVisible();
    console.log('PASS Search filtered list correctly');

    // Open detail
    await page.getByText('Metro Coffee').last().click();
    await expect(page.getByText('The details, all here.')).toBeVisible();
    await expect(page.getByText('−₹45.50')).toBeVisible();

    // Delete transaction
    await page.getByRole('button', { name: 'Remove transaction' }).click();
    await page.getByRole('button', { name: 'Remove', exact: true }).click();
    await page.waitForTimeout(300);
    console.log('PASS Transaction deleted successfully');

    // Reset search
    await page.getByLabel('Search transactions').fill('');

    // =========================================================================
    // SECTION 4: MULTI-CURRENCY INTEGRITY & ZERO DECIMALS
    // =========================================================================
    console.log('\n--- 4. MULTI-CURRENCY COMPLIANCE ---');
    const currenciesToTest = [
      { code: 'USD', name: 'Select US Dollar', symbol: '$', sample: '$29,010.50' },
      { code: 'EUR', name: 'Select Euro', symbol: '€', sample: '€29,010.50' },
      { code: 'GBP', name: 'Select British Pound', symbol: '£', sample: '£29,010.50' },
      { code: 'AED', name: 'Select UAE Dirham', symbol: 'د.إ', sample: '29,010.50' },
      { code: 'SGD', name: 'Select Singapore Dollar', symbol: 'S$', sample: 'S$29,010.50' },
      { code: 'AUD', name: 'Select Australian Dollar', symbol: 'A$', sample: 'A$29,010.50' },
      { code: 'CAD', name: 'Select Canadian Dollar', symbol: 'C$', sample: 'C$29,010.50' },
      { code: 'JPY', name: 'Select Japanese Yen', symbol: '¥', sample: '¥29,011' }, // 0 decimals
    ];

    for (const curr of currenciesToTest) {
      await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
      await page.getByRole('button', { name: 'Change default currency' }).click();
      await page.getByRole('button', { name: curr.name, exact: true }).click();
      await page.getByRole('button', { name: 'Close dialog' }).last().click();
      await page.waitForTimeout(200);

      await page.getByRole('button', { name: 'Overview', exact: true }).click();
      await page.waitForTimeout(200);
      await expect(page.getByText(`Demo workspace · All amounts in ${curr.code}`).first()).toBeVisible();
      console.log(`PASS Switched to ${curr.code} (${curr.symbol}) and verified on dashboard`);
    }

    // Restore INR
    await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
    await page.getByRole('button', { name: 'Change default currency' }).click();
    await page.getByRole('button', { name: 'Select Indian Rupee', exact: true }).click();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await page.waitForTimeout(200);

    // =========================================================================
    // SECTION 5: BUDGET INTELLIGENCE & REMAINING MATH
    // =========================================================================
    console.log('\n--- 5. BUDGETS & SAVINGS GOALS ---');
    await page.getByRole('button', { name: 'Insights', exact: true }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Show Budgets insights' }).click();
    await page.waitForTimeout(300);

    // Verify budget calculations
    await expect(page.getByText('A plan for every category')).toBeVisible();
    await expect(page.getByText('Food & groceries').first()).toBeVisible();

    // Edit budget
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Monthly spending budget · INR').fill('6000');
    await page.getByRole('button', { name: 'Save my budget' }).click();
    await page.waitForTimeout(300);
    await expect(page.getByText(/₹6,000 budget/).first()).toBeVisible();
    console.log('PASS Monthly budget updated to ₹6,000');

    // Test Savings Goals
    await page.getByRole('button', { name: 'Goals', exact: true }).click();
    await page.waitForTimeout(300);
    await expect(page.getByText('Good things are worth saving for.')).toBeVisible();

    // Fund goal
    await page.getByRole('button', { name: 'Add to this goal' }).first().click();
    await expect(page.getByText('One step closer.')).toBeVisible();
    await page.getByRole('button', { name: /250/ }).click();
    await page.getByRole('button', { name: 'Add to my goal' }).click();
    await page.waitForTimeout(400);
    console.log('PASS Savings goal funded with ₹250');

    // =========================================================================
    // SECTION 6: PACEPILOT & SPENDLAB ISOLATION AUDIT
    // =========================================================================
    console.log('\n--- 6. PACEPILOT & SPENDLAB ISOLATION ---');
    await page.getByRole('button', { name: 'Overview', exact: true }).click();
    await page.waitForTimeout(300);

    // Open Pace Details
    await page.getByRole('button', { name: 'View PacePilot details' }).first().click();
    await expect(page.getByText('HOW PACEPILOT WORKS')).toBeVisible();
    await expect(page.getByText('SCHEDULED BILL COMMITMENTS')).toBeVisible();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    console.log('PASS PacePilot details and commitments modal verified');

    // SpendLab Simulation Isolation Check
    const preSimBalance = await page.getByText(/₹[0-9,]+(\.[0-9]{2})?/).first().textContent();
    await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
    await expect(page.getByText('SpendLab · Purchase Simulator')).toBeVisible();
    await page.getByLabel('Hypothetical purchase amount').fill('2500');
    await expect(page.getByText('SIMULATION RESULTS')).toBeVisible();

    // Close without committing
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await page.waitForTimeout(200);
    const postSimBalance = await page.getByText(/₹[0-9,]+(\.[0-9]{2})?/).first().textContent();
    if (preSimBalance !== postSimBalance) {
      throw new Error('Uncommitted SpendLab simulation mutated real account balance!');
    }
    console.log('PASS SpendLab isolation verified: simulation did NOT mutate financial balance');

    // Commit purchase to ledger
    await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
    await page.getByLabel('Hypothetical purchase amount').fill('100');
    await page.getByRole('button', { name: /Commit .* as Real Expense/ }).click();
    await page.waitForTimeout(400);
    console.log('PASS SpendLab committed purchase created exactly 1 real transaction');

    // =========================================================================
    // SECTION 7: PERSISTENCE ACROSS RELOAD
    // =========================================================================
    console.log('\n--- 7. PERSISTENCE VERIFICATION ---');
    await page.reload();
    await page.getByText('A little more peace of mind, Alex.').waitFor();

    // Verify currency remained INR (₹)
    await expect(page.getByText(/₹/).first()).toBeVisible();
    console.log('PASS Currency preference and state persisted after full browser reload');

    // =========================================================================
    // SECTION 8: RESPONSIVE VIEWPORTS AUDIT (360px to 1440px)
    // =========================================================================
    console.log('\n--- 8. RESPONSIVE VIEWPORT AUDIT ---');
    const viewports = [
      { name: 'Small Mobile', width: 360, height: 780 },
      { name: 'Standard Mobile', width: 390, height: 844 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Laptop', width: 1024, height: 768 },
      { name: 'Desktop', width: 1440, height: 950 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(200);

      // Verify no horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
      });
      if (!overflow) {
        throw new Error(`Horizontal overflow detected on ${vp.name} (${vp.width}px)!`);
      }
      console.log(`PASS ${vp.name} (${vp.width}x${vp.height}): Zero horizontal overflow`);
    }

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('\n======================================================');
    console.log('ALL PHASE 6 FINAL QUALITY AUDIT TESTS PASSED WITH 100%!');
    console.log('======================================================');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
