const { chromium } = require('@playwright/test');
const fs = require('fs');

async function check() {
  const canonical = JSON.parse(fs.readFileSync('tests/canonical_paths.json', 'utf8'));
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const entries = Object.entries(canonical);
  const results = [];

  for (const [id, path] of entries) {
    await page.setContent(`<svg viewBox="0 0 24 24"><path id="p" d="${path}" /></svg>`);
    const b = await page.evaluate(() => {
      const el = document.getElementById('p');
      const box = el.getBBox();
      return { x: box.x, y: box.y, w: box.width, h: box.height };
    });
    const right = b.x + b.w;
    const bottom = b.y + b.h;
    const isOut = b.x < -0.1 || b.y < -0.1 || right > 24.1 || bottom > 24.1;
    if (isOut) {
      console.log(`[OUT OF BOUNDS] ${id}: x=${b.x.toFixed(2)}, y=${b.y.toFixed(2)}, w=${b.w.toFixed(2)}, h=${b.h.toFixed(2)}`);
    }
  }

  console.log(`Checked ${entries.length} canonical Simple Icons paths.`);
  await browser.close();
}

check().catch(console.error);
