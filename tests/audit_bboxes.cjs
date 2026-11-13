const { chromium } = require('@playwright/test');
const path = require('path');

async function test() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const filePath = 'file:///' + path.resolve('dist/logo-audit.html').replace(/\\/g, '/');
  await page.goto(filePath);
  
  const results = await page.evaluate(() => {
    const cards = document.querySelectorAll('.card');
    const data = [];
    cards.forEach(card => {
      const id = card.querySelector('.id').textContent.trim();
      const name = card.querySelector('.name').textContent.trim();
      const pathEl = card.querySelector('svg path');
      let bbox = { x: 0, y: 0, width: 0, height: 0 };
      let error = null;
      try {
        const b = pathEl.getBBox();
        bbox = {
          x: Math.round(b.x * 100) / 100,
          y: Math.round(b.y * 100) / 100,
          width: Math.round(b.width * 100) / 100,
          height: Math.round(b.height * 100) / 100
        };
      } catch (e) {
        error = e.message;
      }
      data.push({ id, name, bbox, error });
    });
    return data;
  });
  
  console.log(`Analyzed ${results.length} logos in Chrome SVG engine:`);
  
  const suspicious = [];
  results.forEach(r => {
    const { id, name, bbox } = r;
    // Check if narrow or off-center or missing parts
    const isTooSmall = bbox.width < 8 || bbox.height < 8;
    const isOffCenter = bbox.x < -1 || bbox.y < -1 || (bbox.x + bbox.width) > 25 || (bbox.y + bbox.height) > 25;
    const isNarrow = bbox.width < 14 && bbox.height > 18;
    
    if (isTooSmall || isOffCenter || isNarrow || id === 'netflix' || id === 'playstation') {
      suspicious.push(r);
    }
  });
  
  console.log(`\nFound ${suspicious.length} suspicious or flagged logos:`);
  suspicious.forEach(s => {
    console.log(`- [${s.id}] ${s.name}: bbox = x: ${s.bbox.x}, y: ${s.bbox.y}, w: ${s.bbox.width}, h: ${s.bbox.height}`);
  });

  await browser.close();
}

test().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
