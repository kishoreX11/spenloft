const { chromium } = require('@playwright/test');
const path = require('path');

async function test() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const filePath = 'file:///' + path.resolve('dist/logo-audit.html').replace(/\\/g, '/');
  await page.goto(filePath);

  const targets = ['netflix', 'playstation', 'amazon', 'visa', 'sony', 'figma', 'spotify', 'apple', 'google'];
  const res = await page.evaluate((ids) => {
    return ids.map(id => {
      const card = document.getElementById('brand-' + id);
      if (!card) return { id, error: 'card not found' };
      const pathEl = card.querySelector('svg path');
      const b = pathEl.getBBox();
      return {
        id,
        x: Math.round(b.x * 100) / 100,
        y: Math.round(b.y * 100) / 100,
        w: Math.round(b.width * 100) / 100,
        h: Math.round(b.height * 100) / 100,
      };
    });
  }, targets);

  console.log('Checked targets:');
  res.forEach(r => console.log(`- ${r.id.padEnd(12)}: x=${r.x}, y=${r.y}, w=${r.w}, h=${r.h}`));
  await browser.close();
}

test();

