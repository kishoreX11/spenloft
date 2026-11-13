const https = require('https');
const fs = require('fs');

function fetchSvg(slug) {
  return new Promise((resolve, reject) => {
    const url = `https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/${slug}.svg`;
    https.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        https.get(res.headers.location, (res2) => {
          let data = '';
          res2.on('data', chunk => data += chunk);
          res2.on('end', () => resolve({ slug, data }));
        }).on('error', reject);
        return;
      }
      if (res.statusCode !== 200) {
        resolve({ slug, error: `Status ${res.statusCode}` });
        return;
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ slug, data }));
    }).on('error', reject);
  });
}

async function main() {
  const targets = ['netflix', 'playstation', 'visa', 'sony', 'figma', 'adidas', 'asus', 'lenovo'];
  for (const t of targets) {
    const res = await fetchSvg(t);
    if (res.data) {
      const match = res.data.match(/<path[^>]*d="([^"]+)"/);
      if (match) {
        console.log(`\n// ${t.toUpperCase()}:`);
        console.log(`svgPath: '${match[1]}',`);
      } else {
        console.log(`Could not find path for ${t}`);
      }
    } else {
      console.log(`Error fetching ${t}:`, res.error);
    }
  }
}

main();
