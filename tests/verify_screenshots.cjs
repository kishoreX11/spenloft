const { chromium } = require('@playwright/test');
const path = require('path');

async function test() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  const filePath = 'file:///' + path.resolve('dist/logo-audit.html').replace(/\\/g, '/');
  await page.goto(filePath);

  // Take screenshot of netflix card specifically
  const netflixCard = page.locator('#brand-netflix');
  await netflixCard.screenshot({ path: 'dist/netflix-verified.png' });
  console.log('Saved dist/netflix-verified.png');

  // Also take screenshot of playstation card
  const psCard = page.locator('#brand-playstation');
  await psCard.screenshot({ path: 'dist/playstation-verified.png' });
  console.log('Saved dist/playstation-verified.png');

  // Also take screenshot of amazon card
  const amazonCard = page.locator('#brand-amazon');
  await amazonCard.screenshot({ path: 'dist/amazon-verified.png' });
  console.log('Saved dist/amazon-verified.png');

  await browser.close();
}

test();

