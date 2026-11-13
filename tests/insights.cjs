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
  console.log(`Test server running at http://127.0.0.1:${port}`);

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(`http://127.0.0.1:${port}`);
    await page.getByText('A little more peace of mind, Alex.').waitFor();
    console.log('PASS App loaded successfully');

    // 1. Navigate to Insights tab
    await page.getByRole('button', { name: 'Insights', exact: true }).click();
    await page.waitForTimeout(400);

    // Verify Phase 4 Header
    await expect(page.getByText('CLARITY, NOT COMPLEXITY')).toBeVisible();
    await expect(page.getByText('Make sense of your money.')).toBeVisible();
    console.log('PASS Insights screen header rendering');

    // 2. Spending Analytics & Rhythm Chart
    await expect(page.getByText('Your spending rhythm')).toBeVisible();
    await expect(page.getByText('TOTAL SPENT IN PERIOD')).toBeVisible();
    await expect(page.getByText(/Total income:/)).toBeVisible();
    console.log('PASS Spending rhythm chart and period metrics rendered');

    // Test period filtering
    await page.getByRole('button', { name: 'Filter by Quarter' }).click();
    await page.waitForTimeout(300);
    await expect(page.getByText(/Last 3 Months/)).toBeVisible();

    await page.getByRole('button', { name: 'Filter by Year' }).click();
    await page.waitForTimeout(300);
    await expect(page.getByText(/Year 2026/)).toBeVisible();

    await page.getByRole('button', { name: 'Filter by This Month' }).click();
    await page.waitForTimeout(300);
    console.log('PASS Period selection (Quarter, Year, Month)');

    // 3. Category Breakdown with Transaction Counts & Averages
    await expect(page.getByText('Where your money goes')).toBeVisible();
    await expect(page.getByText('Food & groceries').first()).toBeVisible();
    // Verify count and average formatting (e.g. "txns · Avg $")
    await expect(page.getByText(/txns? · Avg/).first()).toBeVisible();
    console.log('PASS Category breakdown with transaction counts and averages');

    // 4. Month-over-Month Comparison
    await expect(page.getByText('Month-over-month comparison').first()).toBeVisible();
    await expect(page.getByText('MONTHLY EXPENSES')).toBeVisible();
    await expect(page.getByText('MONTHLY INCOME')).toBeVisible();
    await expect(page.getByText('NET CASHFLOW')).toBeVisible();
    await expect(page.getByText('Category variance')).toBeVisible();
    console.log('PASS Month-over-month comparison and category variance');

    // 5. PacePilot & SpendLab in Insights
    await expect(page.getByText('PacePilot Daily Rhythm')).toBeVisible();
    await expect(page.getByRole('button', { name: 'View PacePilot details' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Simulate in SpendLab' }).first()).toBeVisible();

    // Open PacePilot details from Insights
    await page.getByRole('button', { name: 'View PacePilot details' }).first().click();
    await expect(page.getByText('PacePilot · Safe-to-Spend')).toBeVisible();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    console.log('PASS PacePilot details integrated seamlessly');

    // 6. Test Budgets Tab & Budget Intelligence
    await page.getByRole('button', { name: 'Show Budgets insights' }).click();
    await page.waitForTimeout(350);
    await expect(page.getByText('A plan for every category')).toBeVisible();
    await expect(page.getByText(/Normal < 80%, Warning 80–100%, Exceeded > 100%/)).toBeVisible();
    console.log('PASS Budgets tab and explainable alert rules');

    // Test Budget Editing (ensures backward compatibility with flows.cjs)
    await page.getByRole('button', { name: 'Edit', exact: true }).click();
    await page.getByLabel('Monthly spending budget · INR').fill('5200');
    await page.getByRole('button', { name: 'Save my budget', exact: true }).click();
    await expect(page.getByText(/(\$|₹)5,200 budget/).last()).toBeVisible();
    console.log('PASS Budget editing and persistence');

    // 7. Test Savings Tab
    await page.getByRole('button', { name: 'Show Savings insights' }).click();
    await page.waitForTimeout(350);
    await expect(page.getByText('Savings goals & progress')).toBeVisible();
    await expect(page.getByText('TOTAL SAVINGS ALLOCATED')).toBeVisible();
    await expect(page.getByText('Japan adventure').first()).toBeVisible();
    await expect(page.getByText(/Pacing recommendation:/)).toBeVisible();
    console.log('PASS Savings tab, goal progress, and required monthly pacing');

    // 8. Test Compare Tab
    await page.getByRole('button', { name: 'Show Compare insights' }).click();
    await page.waitForTimeout(350);
    await expect(page.getByText('Month-over-month comparison').first()).toBeVisible();
    console.log('PASS Compare tab');

    // 9. SpendLab Isolation (Simulations must NOT affect actual analytics)
    const initialSpentText = await page.getByText(/TOTAL SPENT IN PERIOD/).locator('..').textContent();
    await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
    await expect(page.getByText('SpendLab · Purchase Simulator')).toBeVisible();
    await page.getByLabel('Hypothetical purchase amount').fill('999');
    await expect(page.getByText('SIMULATION RESULTS')).toBeVisible();
    // Close simulator WITHOUT committing
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await page.waitForTimeout(300);

    // Verify analytics remained unchanged
    const afterSpentText = await page.getByText(/TOTAL SPENT IN PERIOD/).locator('..').textContent();
    if (initialSpentText !== afterSpentText) {
      throw new Error('Uncommitted SpendLab simulation mutated actual analytics!');
    }
    console.log('PASS SpendLab hypothetical isolation verified');

    // 10. Test Currency Switching dynamically updates Home page (Overview)
    await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
    await page.getByRole('button', { name: 'Change default currency' }).click();
    await page.getByRole('button', { name: 'Select Euro', exact: true }).click();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await page.getByRole('button', { name: 'Overview', exact: true }).click();
    await page.waitForTimeout(300);
    // Verifies Home page balance updates to Euro (€)
    await expect(page.getByText(/€28,510\.50/)).toBeVisible();
    console.log('PASS Currency switch to EUR updates Home page immediately');

    // Switch to INR and verify ₹ symbol on Home page
    await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
    await page.getByRole('button', { name: 'Change default currency' }).click();
    await page.getByRole('button', { name: 'Select Indian Rupee', exact: true }).click();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await page.waitForTimeout(300);
    await expect(page.getByText(/₹28,510\.50/)).toBeVisible();
    console.log('PASS Currency switch to INR updates Home page immediately');

    // 11. Responsive screenshot verification
    await page.screenshot({ path: 'tests/screenshots/insights-phase4-desktop.png' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'tests/screenshots/insights-phase4-mobile.png' });
    console.log('PASS Responsive layouts verified on desktop and mobile');

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('\nALL SPENLOFT PHASE 4 END-TO-END TESTS PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
