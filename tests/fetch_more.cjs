const https = require('https');
const fs = require('fs');

function fetchSvg(slug) {
  return new Promise((resolve) => {
    const url = `https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/${slug}.svg`;
    https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        https.get(res.headers.location, (res2) => {
          let data = '';
          res2.on('data', chunk => data += chunk);
          res2.on('end', () => resolve({ slug, data }));
        }).on('error', () => resolve({ slug, data: null }));
        return;
      }
      if (res.statusCode !== 200) {
        resolve({ slug, data: null });
        return;
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ slug, data }));
    }).on('error', () => resolve({ slug, data: null }));
  });
}

const map2 = {
  microsoft: 'microsoft',
  adobe: 'adobe',
  ibm: 'ibm',
  hulu: 'hulu',
  subway: 'subway',
  pizzahut: 'pizzahut',
  dunkin: 'dunkin',
  flipkart: 'flipkart',
  decathlon: 'decathlon',
  linkedin: 'linkedin',
  xbox: 'xbox',
  nintendo: 'nintendo',
  chatgpt: 'openai',
  wholefoods: 'wholefoodsmarket',
  disneyplus: 'disneyplus',
  dominos: 'dominos',
  headspace: 'headspace',
};

async function checkMore() {
  const canonical = JSON.parse(fs.readFileSync('tests/canonical_paths.json', 'utf8'));
  for (const [id, slug] of Object.entries(map2)) {
    const res = await fetchSvg(slug);
    if (res.data) {
      const match = res.data.match(/<path[^>]*d="([^"]+)"/);
      if (match) {
        canonical[id] = match[1];
        console.log(`Added ${id} from Simple Icons (${slug})`);
      }
    }
  }
  fs.writeFileSync('tests/canonical_paths.json', JSON.stringify(canonical, null, 2));
  console.log(`Now have ${Object.keys(canonical).length} canonical paths total.`);
}

checkMore();
