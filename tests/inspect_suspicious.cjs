const fs = require('fs');

const content = fs.readFileSync('lib/merchants.ts', 'utf8');

const blocks = content.split(/\n\s*([a-z0-9_-]+):\s*\{/g);
const brands = {};
for (let i = 1; i < blocks.length; i += 2) {
  const key = blocks[i];
  const body = blocks[i+1];
  const idMatch = body.match(/id:\s*['"]([^'"]+)['"]/);
  const nameMatch = body.match(/name:\s*['"]([^'"]+)['"]/);
  const pathMatch = body.match(/svgPath:\s*['"]([^'"]+)['"]/);
  if (idMatch && pathMatch) {
    brands[idMatch[1]] = { name: nameMatch ? nameMatch[1] : key, path: pathMatch[1] };
  }
}

['netflix', 'amazon', 'sony', 'visa', 'figma', 'playstation', 'starbucks', 'nike', 'apple', 'google'].forEach(id => {
  if (brands[id]) {
    console.log(`\n=== ${id} (${brands[id].name}) ===\n${brands[id].path}`);
  }
});
