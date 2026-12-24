// Writes 200 clean sample products and their pictures. Same output every run.
import { mkdirSync, writeFileSync } from 'node:fs';
const colors = ['Red', 'Blue', 'Green', 'Black', 'White'];
const kinds = [['Mug', 9], ['Tote', 14], ['Notebook', 7], ['Cap', 16], ['Bottle', 18], ['Poster', 12], ['Sticker pack', 4], ['Tee', 20]];
const fill = { Red: '#c0392b', Blue: '#2e6da4', Green: '#2e8b57', Black: '#222222', White: '#dddddd' };
mkdirSync('images', { recursive: true });
mkdirSync('data', { recursive: true });
const items = [];
for (let n = 1; n <= 200; n++) {
  const [kind, base] = kinds[n % kinds.length], color = colors[n % colors.length];
  const id = `item-${String(n).padStart(3, '0')}`;
  writeFileSync(`images/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${fill[color]}"/><text x="200" y="160" font-size="32" text-anchor="middle" fill="${color === 'White' ? '#222' : '#fff'}">${color} ${kind}</text></svg>`);
  items.push({ id, name: `${color} ${kind} ${n}`, price: base + (n % 10) * 0.5, description: `Sample ${color.toLowerCase()} ${kind.toLowerCase()} for testing.`, image: `images/${id}.svg` });
}
writeFileSync('data/products.json', JSON.stringify(items, null, 2) + '\n');
console.log(`Wrote ${items.length} products`);
