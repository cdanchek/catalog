import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const MAX_BAD = 0.05;          // above 5% bad, stop the whole release
const MAX_IMAGE = 300 * 1024;

export function load(file = 'data/products.json') {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(data) || data.length === 0) throw new Error('products.json must be a non-empty list');
  return data;
}

function problems(p, seen, root) {
  if (!p || typeof p !== 'object') return ['not a product object'];
  const out = [];
  if (typeof p.id !== 'string' || !/^[a-z0-9-]+$/.test(p.id)) out.push('bad id');
  else if (seen.has(p.id)) out.push('duplicate id');
  if (typeof p.name !== 'string' || !p.name.trim()) out.push('missing name');
  if (typeof p.price !== 'number' || !(p.price > 0)) out.push('price must be a number above 0');
  if (typeof p.description !== 'string' || !p.description.trim()) out.push('missing description');
  if (typeof p.image !== 'string' || !/^images\/[A-Za-z0-9_-]+\.(svg|png|jpg|webp)$/.test(p.image)) out.push('bad image path');
  else {
    try { if (statSync(join(root, p.image)).size > MAX_IMAGE) out.push('image over 300 KB'); }
    catch { out.push('image file not found'); }
  }
  return out;
}

// Splits the list into items that may ship and items held back.
export function split(products, root = '.') {
  const good = [], bad = [], seen = new Set();
  products.forEach((p, row) => {
    const why = problems(p, seen, root);
    if (why.length) bad.push({ row, id: p?.id ?? '(none)', why });
    else { good.push(p); seen.add(p.id); }
  });
  return { good, bad, rate: bad.length / products.length };
}
