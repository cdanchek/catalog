// Exit 0 = safe to ship by itself. Exit 1 = a person must click Merge.
import { load, split } from './lib.mjs';
const [oldFile, newFile] = process.argv.slice(2);
const before = load(oldFile), after = load(newFile);
const now = new Map(after.map(p => [p.id, p]));
const oldBad = new Set(split(before).bad.map(b => b.id));
const reasons = [];
for (const p of before) {
  const q = now.get(p.id);
  if (!q) reasons.push(`removed: ${p.id}`);
  else if (typeof p.price === 'number' && Math.abs(q.price - p.price) > p.price * 0.3) reasons.push(`price moved over 30%: ${p.id}`);
}
for (const b of split(after).bad) if (!oldBad.has(b.id)) reasons.push(`newly broken: ${b.id}`);
for (const r of reasons) console.log(r);
process.exit(reasons.length ? 1 : 0);
