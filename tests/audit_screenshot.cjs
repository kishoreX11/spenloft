const { chromium } = require('@playwright/test');
const path = require('path');

async function test() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  
  const filePath = 'file:///' + path.resolve('dist/logo-audit.html').replace(/\\/g, '/');
  await page.goto(filePath);
  
  await page.screenshot({ path: 'dist/logo-audit-overview.png', fullPage: true });
  console.log('Saved dist/logo-audit-overview.png');

  await browser.close();
}

test().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
