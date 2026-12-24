import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { load, split, MAX_BAD } from './lib.mjs';

const { good, bad, rate } = split(load());
mkdirSync('report', { recursive: true });
writeFileSync('report/quarantine.json', JSON.stringify(bad, null, 2));
for (const b of bad) console.log(`FAIL row ${b.row}  ${b.id}: ${b.why.join(', ')}`);
const summary = `${good.length} passed, ${bad.length} held back (${(rate * 100).toFixed(1)}%)`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${summary}\n` + bad.map(b => `- ${b.id}: ${b.why.join(', ')}\n`).join(''));
}
if (rate > MAX_BAD) { console.error(`STOP: more than ${MAX_BAD * 100}% of items are bad`); process.exit(1); }
