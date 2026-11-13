const fs = require('fs');
const readline = require('readline');

async function search() {
  const fileStream = fs.createReadStream('C:/Users/kisho/.gemini/antigravity/brain/8cd46c6b-e446-4ee5-823a-82752989836d/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('PHASE 5') || line.includes('PHASE 6')) {
      const parsed = JSON.parse(line);
      console.log(`Step ${parsed.step_index}: [${parsed.type}] ${parsed.source}`);
      if (parsed.content) {
        console.log('Content snippet:', parsed.content.slice(0, 150).replace(/\n/g, ' '));
      }
    }
  }
}

search();

