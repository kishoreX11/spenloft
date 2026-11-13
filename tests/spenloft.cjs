const { chromium, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.getByText('A little more peace of mind, Alex.').waitFor();

    // 1. Verify Spenloft branding
    await expect(page.getByText('Spenloft.').first()).toBeVisible();
    console.log('PASS Spenloft brand rendering');

    // 2. Verify PacePilot Card on Overview
    await expect(page.getByText('PACEPILOT', { exact: true })).toBeVisible();
    await expect(page.getByText('Safe-to-Spend', { exact: true })).toBeVisible();
    await expect(page.getByText('/ day safe pace')).toBeVisible();
    console.log('PASS PacePilot card visible with daily rate');

    // 3. Test SpendLab Simulation Flow
    await page.getByRole('button', { name: 'Simulate in SpendLab' }).first().click();
    await expect(page.getByText('SpendLab · Purchase Simulator')).toBeVisible();
    await page.getByLabel('Hypothetical purchase amount').fill('450');
    await expect(page.getByText('SIMULATION RESULTS')).toBeVisible();
    await expect(page.getByText('Daily Safe-to-Spend')).toBeVisible();
    await expect(page.getByText('Projected Cash Balance')).toBeVisible();
    console.log('PASS SpendLab interactive simulation');

    // 4. Test Commit to Ledger
    await page.getByRole('button', { name: /Commit (\$|₹)450\.00 as Real Expense/ }).click();
    await expect(page.getByText('Expense added. You’re all caught up.')).toBeVisible();
    console.log('PASS SpendLab commit to ledger');

    // 5. Test PacePilot Detail Sheet
    await page.getByRole('button', { name: 'View PacePilot details' }).first().click();
    await expect(page.getByText('PacePilot · Safe-to-Spend')).toBeVisible();
    await expect(page.getByText('HOW PACEPILOT WORKS')).toBeVisible();
    await expect(page.getByText('SCHEDULED BILL COMMITMENTS')).toBeVisible();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    console.log('PASS PacePilot breakdown sheet');

    // 6. Test Assistant queries for PacePilot and SpendLab
    await page.getByRole('button', { name: 'FinX AI', exact: true }).click();
    await page.getByText('How much is safe for me to spend today?').click();
    await expect(page.getByText('PacePilot Safe-to-Spend')).toBeVisible({ timeout: 5000 });
    console.log('PASS PacePilot query in AI companion');

    if (errors.length) throw new Error(errors.join('\n'));
    console.log('ALL SPENLOFT SIGNATURE TESTS PASSED!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
