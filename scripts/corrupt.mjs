// Deliberately breaks a small share of items. Usage: npm run corrupt -- 3   (percent)
import { mkdirSync, writeFileSync } from 'node:fs';
import { load } from './lib.mjs';

const percent = Number(process.argv[2] ?? 3);
if (!(percent > 0 && percent <= 100)) { console.error('Give a percent from 0 to 100'); process.exit(1); }
const items = load();
const breaks = {
  'negative price': p => { p.price = -1; },
  'price as text': p => { p.price = 'ten dollars'; },
  'blank name': p => { p.name = ''; },
  'no description': p => { delete p.description; },
  'missing picture': p => { p.image = 'images/not-there.svg'; },
  'duplicate id': (p, i) => { p.id = items[i - 1].id; },
};
const names = Object.keys(breaks);
const count = Math.max(1, Math.round(items.length * percent / 100));
const step = Math.floor(items.length / count);
const log = [];
for (let k = 0; k < count; k++) {
  const i = k * step + Math.min(1, step - 1);   // spread evenly, skip row 0
  const kind = names[k % names.length];
  log.push({ row: i, id: items[i].id, kind });
  breaks[kind](items[i], i);
}
writeFileSync('data/products.json', JSON.stringify(items, null, 2) + '\n');
mkdirSync('report', { recursive: true });
writeFileSync('report/corrupted.json', JSON.stringify(log, null, 2));
console.table(log);
