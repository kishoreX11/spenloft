const { chromium } = require('@playwright/test');

// Let's test standard SVG transforms or scaled path for Amazon
async function test() {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Test Amazon A-to-Z smile arrow + A mark or just the smile nicely centered in 24x24
  // The classic Amazon smile:
  // Starts at left (x ~ 1.5) curves down to ~19 and right arrow at ~22.5
  const smilePath = 'M1.5 14.5c4.5 3.5 12.5 4.5 18.5 0 .4-.3.9.2.6.6-4.5 4-13.5 4-19.5-.2-.3-.3 0-.7.4-.4zm18.8-.4c-.4-.5-2.2-.2-3.1-.1-.3 0-.3-.2-.1-.4 1.5-1.1 3.9-.8 4.2-.4.3.4-.1 2.8-1.5 3.9-.2.2-.4.1-.3-.2.3-.7 1-2.4.8-2.8zM14.2 8.5c-.8.8-1.8 1.2-3 1.2-2.1 0-3.6-1.4-3.6-3.4 0-2.1 1.6-3.5 3.8-3.5 1.1 0 2 .4 2.8 1V2.5h2v7.2h-2V8.5zm0-2.8c-.5-.5-1.2-.8-1.9-.8-1.2 0-2 .8-2 2s.8 2 2 2c.7 0 1.4-.3 1.9-.8V5.7z';

  await page.setContent(`<svg viewBox="0 0 24 24"><path id="p" d="${smilePath}" /></svg>`);
  const b = await page.evaluate(() => {
    const box = document.getElementById('p').getBBox();
    return { x: box.x, y: box.y, w: box.width, h: box.height };
  });
  console.log('Scaled Amazon bbox:', b);
  await browser.close();
}

test();
