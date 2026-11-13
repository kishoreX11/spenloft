const fs = require('fs');

const line = fs.readFileSync('C:/Users/kisho/.gemini/antigravity/brain/8cd46c6b-e446-4ee5-823a-82752989836d/.system_generated/logs/transcript.jsonl', 'utf8')
  .split('\n')
  .filter(Boolean)
  .map(l => JSON.parse(l))
  .find(s => s.step_index === 645);

if (line) {
  console.log(line.content.slice(0, 1500));
}

