const fs = require('fs');

const content = fs.readFileSync('lib/merchants.ts', 'utf8');

const blocks = content.split(/\n\s*([a-z0-9_-]+):\s*\{/g);
const brands = [];
for (let i = 1; i < blocks.length; i += 2) {
  const key = blocks[i];
  const body = blocks[i+1];
  const idMatch = body.match(/id:\s*['"]([^'"]+)['"]/);
  const nameMatch = body.match(/name:\s*['"]([^'"]+)['"]/);
  const pathMatch = body.match(/svgPath:\s*['"]([^'"]+)['"]/);
  const colorMatch = body.match(/color:\s*['"]([^'"]+)['"]/);
  const bgLightMatch = body.match(/bgLight:\s*['"]([^'"]+)['"]/);
  if (idMatch && pathMatch) {
    brands.push({
      key,
      id: idMatch[1],
      name: nameMatch ? nameMatch[1] : key,
      color: colorMatch ? colorMatch[1] : '#111827',
      bgLight: bgLightMatch ? bgLightMatch[1] : '#f3f4f6',
      path: pathMatch[1]
    });
  }
}

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Spenloft Brand Logo Audit</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
  h1 { margin-bottom: 8px; }
  p { color: #94a3b8; margin-top: 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 16px; margin-top: 24px; }
  .card { background: #1e293b; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; align-items: center; text-align: center; border: 1px solid #334155; }
  .icon-box { width: 48px; height: 48px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
  .name { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; color: #f1f5f9; }
  .id { font-size: 10px; color: #64748b; font-family: monospace; }
  svg { width: 26px; height: 26px; }
</style>
</head>
<body>
  <h1>Spenloft Brand Logos — Audit Gallery (${brands.length} Brands)</h1>
  <p>Rendered with viewBox="0 0 24 24" (default non-zero winding, matching BrandLogo.tsx)</p>
  <div class="grid">
    ${brands.map(b => `
      <div class="card" id="brand-${b.id}">
        <div class="icon-box" style="background-color: ${b.bgLight};">
          <svg viewBox="0 0 24 24">
            <path d="${b.path}" fill="${b.color}" />
          </svg>
        </div>
        <div class="name" title="${b.name}">${b.name}</div>
        <div class="id">${b.id}</div>
      </div>
    `).join('\n')}
  </div>
</body>
</html>`;

fs.writeFileSync('dist/logo-audit.html', html, 'utf8');
console.log('Generated dist/logo-audit.html with', brands.length, 'logos');

