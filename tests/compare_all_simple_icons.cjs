const https = require('https');
const fs = require('fs');

const content = fs.readFileSync('lib/merchants.ts', 'utf8');
const blocks = content.split(/\n\s*([a-z0-9_-]+):\s*\{/g);
const brandIds = [];
for (let i = 1; i < blocks.length; i += 2) {
  const body = blocks[i+1];
  const idMatch = body.match(/id:\s*['"]([^'"]+)['"]/);
  if (idMatch) brandIds.push(idMatch[1]);
}

console.log('Total brands to check:', brandIds.length);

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

// Map finX merchant ids to Simple Icons slugs if different
const slugMap = {
  apple: 'apple',
  google: 'google',
  microsoft: 'microsoft',
  samsung: 'samsung',
  dell: 'dell',
  hp: 'hp',
  lenovo: 'lenovo',
  adobe: 'adobe',
  intel: 'intel',
  nvidia: 'nvidia',
  asus: 'asus',
  sony: 'sony',
  oneplus: 'oneplus',
  xiaomi: 'xiaomi',
  realme: 'realme',
  lg: 'lg',
  ibm: 'ibm',
  netflix: 'netflix',
  spotify: 'spotify',
  youtube: 'youtube',
  disneyplus: 'disneyplus',
  primevideo: 'primevideo',
  applemusic: 'applemusic',
  twitch: 'twitch',
  crunchyroll: 'crunchyroll',
  hulu: 'hulu',
  soundcloud: 'soundcloud',
  audible: 'audible',
  swiggy: 'swiggy',
  zomato: 'zomato',
  dominos: 'dominos',
  mcdonalds: 'mcdonalds',
  kfc: 'kfc',
  starbucks: 'starbucks',
  subway: 'subway',
  pizzahut: 'pizzahut',
  burgerking: 'burgerking',
  dunkin: 'dunkin',
  ikea: 'ikea',
  nike: 'nike',
  adidas: 'adidas',
  puma: 'puma',
  decathlon: 'decathlon',
  zara: 'zara',
  hm: 'handm',
  uniqlo: 'uniqlo',
  target: 'target',
  uber: 'uber',
  airbnb: 'airbnb',
  booking: 'bookingdotcom',
  irctc: 'irctc',
  ubereats: 'ubereats',
  lyft: 'lyft',
  expedia: 'expedia',
  paypal: 'paypal',
  visa: 'visa',
  mastercard: 'mastercard',
  paytm: 'paytm',
  phonepe: 'phonepe',
  razorpay: 'razorpay',
  stripe: 'stripe',
  amex: 'americanexpress',
  whatsapp: 'whatsapp',
  telegram: 'telegram',
  instagram: 'instagram',
  facebook: 'facebook',
  x: 'x',
  linkedin: 'linkedin',
  discord: 'discord',
  steam: 'steam',
  playstation: 'playstation',
  xbox: 'xbox',
  epicgames: 'epicgames',
  nintendo: 'nintendo',
  riotgames: 'riotgames',
  roblox: 'roblox',
  coursera: 'coursera',
  udemy: 'udemy',
  duolingo: 'duolingo',
  skillshare: 'skillshare',
  khanacademy: 'khanacademy',
  edx: 'edx',
  strava: 'strava',
  fitbit: 'fitbit',
  github: 'github',
  notion: 'notion',
  figma: 'figma'
};

async function run() {
  const found = {};
  for (const [finxId, slug] of Object.entries(slugMap)) {
    const res = await fetchSvg(slug);
    if (res.data) {
      const match = res.data.match(/<path[^>]*d="([^"]+)"/);
      if (match) {
        found[finxId] = match[1];
      }
    }
  }
  fs.writeFileSync('tests/canonical_paths.json', JSON.stringify(found, null, 2));
  console.log('Fetched', Object.keys(found).length, 'canonical paths from Simple Icons');
}

run();
