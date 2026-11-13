const fs = require('fs');

const canonical = JSON.parse(fs.readFileSync('tests/canonical_paths.json', 'utf8'));

// Also add the centered Amazon path
canonical['amazon'] = 'M1.5 14.5c4.5 3.5 12.5 4.5 18.5 0 .4-.3.9.2.6.6-4.5 4-13.5 4-19.5-.2-.3-.3 0-.7.4-.4zm18.8-.4c-.4-.5-2.2-.2-3.1-.1-.3 0-.3-.2-.1-.4 1.5-1.1 3.9-.8 4.2-.4.3.4-.1 2.8-1.5 3.9-.2.2-.4.1-.3-.2.3-.7 1-2.4.8-2.8zM14.2 8.5c-.8.8-1.8 1.2-3 1.2-2.1 0-3.6-1.4-3.6-3.4 0-2.1 1.6-3.5 3.8-3.5 1.1 0 2 .4 2.8 1V2.5h2v7.2h-2V8.5zm0-2.8c-.5-.5-1.2-.8-1.9-.8-1.2 0-2 .8-2 2s.8 2 2 2c.7 0 1.4-.3 1.9-.8V5.7z';

let merchantsCode = fs.readFileSync('lib/merchants.ts', 'utf8');

let updatedCount = 0;
for (const [id, path] of Object.entries(canonical)) {
  // Regex to find the brand block by id
  // id: 'netflix', ... svgPath: '...'
  const regex = new RegExp(`(id:\\s*['"]${id}['"][\\s\\S]*?svgPath:\\s*['"])[^'"]+(['"])`);
  if (regex.test(merchantsCode)) {
    merchantsCode = merchantsCode.replace(regex, `$1${path}$2`);
    updatedCount++;
  } else {
    console.log(`Could not find brand block for id: ${id}`);
  }
}

console.log(`Updated ${updatedCount} brands in lib/merchants.ts`);
fs.writeFileSync('lib/merchants.ts', merchantsCode, 'utf8');

