const fs = require('fs');

const content = fs.readFileSync('lib/merchants.ts', 'utf8');
const canonical = JSON.parse(fs.readFileSync('tests/canonical_paths.json', 'utf8'));

const blocks = content.split(/\n\s*([a-z0-9_-]+):\s*\{/g);
const currentPaths = {};
for (let i = 1; i < blocks.length; i += 2) {
  const body = blocks[i+1];
  const idMatch = body.match(/id:\s*['"]([^'"]+)['"]/);
  const pathMatch = body.match(/svgPath:\s*['"]([^'"]+)['"]/);
  if (idMatch && pathMatch) {
    currentPaths[idMatch[1]] = pathMatch[1];
  }
}

console.log('Comparing current paths with canonical paths:');
const differences = [];
for (const [id, canonPath] of Object.entries(canonical)) {
  const current = currentPaths[id];
  if (!current) {
    console.log(`[NOT IN MERCHANTS] ${id}`);
    continue;
  }
  if (current !== canonPath) {
    differences.push({
      id,
      curLen: current.length,
      canonLen: canonPath.length,
      curPath: current,
      canonPath: canonPath
    });
  }
}

console.log(`Found ${differences.length} brands where current differs from canonical Simple Icons:`);
differences.forEach(d => {
  console.log(`- ${d.id.padEnd(16)}: curLen=${d.curLen}, canonLen=${d.canonLen}`);
});
