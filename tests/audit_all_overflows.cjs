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
      try {
        const b = pathEl.getBBox();
        bbox = {
          x: Math.round(b.x * 100) / 100,
          y: Math.round(b.y * 100) / 100,
          width: Math.round(b.width * 100) / 100,
          height: Math.round(b.height * 100) / 100
        };
      } catch (e) {}
      data.push({ id, name, bbox });
    });
    return data;
  });

  console.log('--- ALL LOGOS WITH ANY OVERFLOW (outside 0..24) OR UNDERSIZED (< 12) ---');
  results.forEach(r => {
    const { id, name, bbox } = r;
    const right = Math.round((bbox.x + bbox.width) * 100) / 100;
    const bottom = Math.round((bbox.y + bbox.height) * 100) / 100;
    const overflowLeft = bbox.x < -0.05;
    const overflowTop = bbox.y < -0.05;
    const overflowRight = right > 24.05;
    const overflowBottom = bottom > 24.05;
    const isUndersized = bbox.width < 12 || bbox.height < 12;

    if (overflowLeft || overflowTop || overflowRight || overflowBottom || isUndersized) {
      console.log(`[FLAG] ${id.padEnd(16)} | ${name.padEnd(20)} | x:${bbox.x.toString().padStart(5)}, y:${bbox.y.toString().padStart(5)}, w:${bbox.width.toString().padStart(5)}, h:${bbox.height.toString().padStart(5)} | r:${right.toString().padStart(5)}, b:${bottom.toString().padStart(5)} | ${overflowLeft ? 'OVER_L ' : ''}${overflowRight ? 'OVER_R ' : ''}${overflowBottom ? 'OVER_B ' : ''}${isUndersized ? 'UNDERSIZED ' : ''}`);
    }
  });

  await browser.close();
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
