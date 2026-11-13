const fs = require('fs');

const content = fs.readFileSync('lib/merchants.ts', 'utf8');
const canonical = JSON.parse(fs.readFileSync('tests/canonical_paths.json', 'utf8'));

const blocks = content.split(/\n\s*([a-z0-9_-]+):\s*\{/g);
const allBrands = [];
for (let i = 1; i < blocks.length; i += 2) {
  const body = blocks[i+1];
  const idMatch = body.match(/id:\s*['"]([^'"]+)['"]/);
  const nameMatch = body.match(/name:\s*['"]([^'"]+)['"]/);
  const pathMatch = body.match(/svgPath:\s*['"]([^'"]+)['"]/);
  if (idMatch) {
    allBrands.push({ id: idMatch[1], name: nameMatch ? nameMatch[1] : idMatch[1], path: pathMatch ? pathMatch[1] : '' });
  }
}

const remaining = allBrands.filter(b => !canonical[b.id]);
console.log(`Remaining brands not yet in canonical list (${remaining.length}):`);
remaining.forEach(r => console.log(`- ${r.id.padEnd(16)}: ${r.name}`));
