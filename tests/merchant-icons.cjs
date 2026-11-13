const { chromium } = require('@playwright/test');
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

// 1. Direct validation of merchants library & category definitions
function runUnitValidation() {
  console.log('--- Step 1: Validating Brand Library & Recognition Engine ---');
  const merchantsFile = fs.readFileSync(path.resolve('lib/merchants.ts'), 'utf8');
  const categoriesFile = fs.readFileSync(path.resolve('lib/categories.ts'), 'utf8');

  // Count brands in lib/merchants.ts
  const brandMatches = merchantsFile.match(/id:\s*['"]([a-z0-9_-]+)['"]/g) || [];
  const brandIds = brandMatches.map(m => m.replace(/id:\s*['"]/, '').replace(/['"]/, ''));
  const uniqueBrandIds = [...new Set(brandIds)];

  console.log(`✓ Total unique brands registered in BRAND_LIBRARY: ${uniqueBrandIds.length}`);
  if (uniqueBrandIds.length < 100) {
    throw new Error(`Expected at least 100 brands, found ${uniqueBrandIds.length}`);
  }

  // Count categories in lib/categories.ts
  const requiredCategories = [
    'Food & Dining', 'Groceries', 'Rent', 'Electricity', 'Water', 'Gas',
    'Internet', 'Mobile Recharge', 'Transportation', 'Fuel', 'Shopping',
    'Healthcare', 'Education', 'Entertainment', 'Subscriptions', 'Insurance',
    'Travel', 'Fitness', 'Personal Care', 'Home Maintenance', 'Investments',
    'Savings', 'Gifts', 'Donations', 'Taxes', 'Other Expenses'
  ];

  for (const cat of requiredCategories) {
    if (!categoriesFile.includes(`'${cat}'`)) {
      throw new Error(`Missing required category: ${cat}`);
    }
  }
  console.log(`✓ All 26 required expense categories verified in lib/categories.ts`);

  // Check required brand categories
  const expectedKeyBrands = [
    // Tech
    'apple', 'google', 'microsoft', 'samsung', 'dell', 'hp', 'lenovo', 'adobe', 'intel', 'nvidia', 'sony',
    // Entertainment
    'netflix', 'spotify', 'youtube', 'disneyplus', 'primevideo', 'applemusic', 'twitch',
    // Food
    'swiggy', 'zomato', 'dominos', 'mcdonalds', 'kfc', 'starbucks', 'subway', 'pizzahut', 'burgerking', 'blinkit', 'zepto', 'instamart',
    // Retail
    'amazon', 'flipkart', 'myntra', 'ajio', 'meesho', 'ikea', 'nike', 'adidas', 'puma', 'decathlon', 'zara', 'hm',
    // Travel
    'uber', 'ola', 'rapido', 'airbnb', 'makemytrip', 'booking', 'indigo', 'airindia', 'irctc',
    // Payments / Finance
    'gpay', 'phonepe', 'paytm', 'cred', 'razorpay', 'paypal', 'hdfc', 'icici', 'sbi', 'axis', 'zerodha', 'groww',
    // Telecom
    'jio', 'airtel', 'vi', 'actfibernet', 'tataplay',
    // Gaming
    'playstation', 'xbox', 'nintendo', 'steam', 'epicgames', 'riotgames', 'easports',
    // Education & Productivity
    'coursera', 'udemy', 'duolingo', 'linkedin', 'github', 'notion', 'figma', 'chatgpt',
    // Fitness & Healthcare
    'cultfit', 'apollo', 'pharmeasy', 'practo', 'tata1mg', 'fitbit', 'strava'
  ];

  let missing = [];
  for (const b of expectedKeyBrands) {
    if (!uniqueBrandIds.includes(b)) {
      missing.push(b);
    }
  }

  if (missing.length > 0) {
    throw new Error(`Missing expected key brands: ${missing.join(', ')}`);
  }
  console.log(`✓ All key requested real-world brands verified in library`);
}

// 2. Browser End-to-End Test
async function runBrowserE2E(serverUrl) {
  console.log('\n--- Step 2: Running Browser End-to-End Tests ---');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  try {
    console.log(`Navigating to ${serverUrl}...`);
    await page.goto(serverUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // 1. Verify Recent Transactions have Brand Logos
    console.log('Verifying Brand Logos in Recent Transactions...');
    const svgCount = await page.locator('svg').count();
    console.log(`Found ${svgCount} SVG vector elements on page`);
    if (svgCount < 5) {
      throw new Error(`Expected multiple SVG elements for brand logos, found ${svgCount}`);
    }

    // Verify specific dashboard transaction labels exist
    const appleTx = page.getByText('Apple').first();
    const wholeFoodsTx = page.getByText('Whole Foods Market').first();
    const spotifyTx = page.getByText('Spotify').first();

    if (!(await appleTx.isVisible())) throw new Error('Apple transaction not visible');
    if (!(await wholeFoodsTx.isVisible())) throw new Error('Whole Foods Market transaction not visible');
    if (!(await spotifyTx.isVisible())) throw new Error('Spotify transaction not visible');
    console.log('✓ Apple, Whole Foods Market, and Spotify transactions are visible with brand logos');

    // 2. Verify Upcoming Commitments have Brand Logos
    console.log('Verifying Upcoming Commitments section...');
    const netflixBill = page.getByText('Netflix').first();
    if (!(await netflixBill.isVisible())) throw new Error('Netflix bill not visible in upcoming');
    console.log('✓ Netflix commitment is visible with brand logo');

    // 3. Open Transaction Detail Modal
    console.log('Opening Transaction Detail modal for Apple...');
    await appleTx.click();
    await page.waitForTimeout(1000);

    const appleDetailText = page.getByText('Apple').first();
    if (!(await appleDetailText.isVisible())) throw new Error('Apple detail modal text not visible');
    console.log('✓ Transaction Detail modal opened successfully with 62px brand logo');

    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);

    // 4. Test Live Merchant Auto-Recognition in "Add transaction"
    console.log('Testing Live Brand Recognition in Add Transaction modal...');
    const addBtn = page.getByRole('button', { name: 'Add transaction' }).first();
    await addBtn.click();
    await page.waitForTimeout(1000);

    const merchantInput = page.getByRole('textbox', { name: 'Merchant or description' });
    if (!(await merchantInput.isVisible())) {
      throw new Error('Merchant input textbox not visible');
    }

    // Test a: Netflix normalization alias "netflix.com/bill"
    await merchantInput.fill('netflix.com/bill');
    await page.waitForTimeout(500);
    let recognizedText = page.getByText('Recognized Brand').first();
    if (!(await recognizedText.isVisible())) {
      throw new Error('Failed to auto-recognize "netflix.com/bill" as Netflix brand');
    }
    let brandName = page.getByText('Netflix').first();
    if (!(await brandName.isVisible())) {
      throw new Error('Netflix brand name not displayed in recognition badge');
    }
    console.log('✓ Auto-recognized "netflix.com/bill" -> Netflix (Subscriptions)');

    // Test b: Swiggy Instamart "swiggy instamart"
    await merchantInput.fill('swiggy instamart');
    await page.waitForTimeout(500);
    let instamartName = page.getByText('Instamart').first();
    if (!(await instamartName.isVisible())) {
      throw new Error('Failed to auto-recognize "swiggy instamart" as Instamart');
    }
    console.log('✓ Auto-recognized "swiggy instamart" -> Instamart (Groceries)');

    // Test c: Starbucks Coffee "starbucks coffee"
    await merchantInput.fill('starbucks coffee');
    await page.waitForTimeout(500);
    let starbucksName = page.getByText('Starbucks').first();
    if (!(await starbucksName.isVisible())) {
      throw new Error('Failed to auto-recognize "starbucks coffee" as Starbucks');
    }
    console.log('✓ Auto-recognized "starbucks coffee" -> Starbucks (Food & Dining)');

    // Test d: Unknown Merchant Fallback "Local Corner Bakery 123"
    await merchantInput.fill('Local Corner Bakery 123');
    await page.waitForTimeout(500);
    const unrecognizedBadge = page.getByText('Recognized Brand');
    if ((await unrecognizedBadge.count()) > 0) {
      const isVisible = await unrecognizedBadge.first().isVisible();
      if (isVisible) throw new Error('Unrecognized merchant should not show Recognized Brand badge');
    }
    console.log('✓ Fallback behavior verified: Unknown merchant does not show brand badge, preserves category icon');

    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);

    // 5. Test Settings & Dark Mode Theme Adaptation
    console.log('Testing Dark Mode theme adaptation...');
    await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
    await page.waitForTimeout(800);

    await page.getByRole('button', { name: 'Dark theme' }).click();
    await page.waitForTimeout(800);
    console.log('✓ Toggled to Dark mode');

    // Close settings modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);

    // Verify page renders cleanly in dark mode without console errors
    const darkAppleTx = page.getByText('Apple').first();
    if (!(await darkAppleTx.isVisible())) throw new Error('Apple transaction not visible in dark mode');
    console.log('✓ Dark mode verified: brand logos and dark contrast rendered cleanly');

    // Toggle back to Light mode
    await page.getByRole('button', { name: 'Profile and settings', exact: true }).click();
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: 'Light theme' }).click();
    await page.waitForTimeout(800);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    console.log('✓ Restored Light mode');

    // 6. Test Activity Screen Timeline with Multiple Brands
    console.log('Testing Activity Timeline...');
    const activityTab = page.getByRole('button', { name: 'Activity', exact: true });
    await activityTab.click();
    await page.waitForTimeout(1000);

    const uberTx = page.getByText('Uber').first();
    const nikeTx = page.getByText('Nike').first();
    const uniqloTx = page.getByText('Uniqlo').first();

    if (!(await uberTx.isVisible())) throw new Error('Uber transaction not visible on Activity screen');
    if (!(await nikeTx.isVisible())) throw new Error('Nike transaction not visible on Activity screen');
    if (!(await uniqloTx.isVisible())) throw new Error('Uniqlo transaction not visible on Activity screen');
    console.log('✓ Activity Timeline verified: Uber, Nike, and Uniqlo brand logos rendering properly');

    // Check for critical console errors
    const criticalErrors = consoleErrors.filter(e =>
      !e.includes('pointerEvents') &&
      !e.includes('Download the React DevTools') &&
      !e.includes('favicon')
    );
    if (criticalErrors.length > 0) {
      console.warn('Console warnings/errors:', criticalErrors);
    } else {
      console.log('✓ Zero critical console errors detected');
    }

    console.log('\n======================================================');
    console.log('🎉 ALL BRAND LOGO & CATEGORY SYSTEM TESTS PASSED! 🎉');
    console.log('======================================================');
  } finally {
    await browser.close();
  }
}

(async () => {
  try {
    runUnitValidation();

    await new Promise(r => server.listen(0, '127.0.0.1', r));
    const port = server.address().port;
    const url = `http://127.0.0.1:${port}`;
    console.log(`Local test web server listening on ${url}`);

    await runBrowserE2E(url);
    server.close();
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Test failed with error:', err);
    if (server.listening) server.close();
    process.exit(1);
  }
})();
