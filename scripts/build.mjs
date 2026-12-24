import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { load, split, MAX_BAD } from './lib.mjs';

const { good, bad, rate } = split(load());
if (rate > MAX_BAD) { console.error(`Build stopped: ${bad.length} bad items`); process.exit(1); }

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font-family:system-ui,sans-serif;margin:24px}#list{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
article{border:1px solid #ccc;border-radius:8px;padding:12px}article[hidden]{display:none}img{width:100%}input{padding:8px;width:100%;max-width:320px;margin-bottom:16px}</style>
</head><body>${body}</body></html>`;

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/images', { recursive: true });
for (const p of good) cpSync(p.image, `dist/${p.image}`);

const cards = good.map(p => `<article data-id="${esc(p.id)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
<h2>${esc(p.name)}</h2><p>$${p.price.toFixed(2)}</p><p>${esc(p.description)}</p></article>`).join('\n');
const search = `<script>document.getElementById('q').addEventListener('input',e=>{const q=e.target.value.toLowerCase();
for(const a of document.querySelectorAll('article'))a.hidden=!a.textContent.toLowerCase().includes(q)})</script>`;

writeFileSync('dist/index.html', page('Catalog', `<h1>Catalog</h1><input id="q" type="search" placeholder="Search"><div id="list">${cards}</div>${search}`));
writeFileSync('dist/404.html', page('Not found', '<h1>Page not found</h1><a href="/">Back to the catalog</a>'));
writeFileSync('dist/products.json', JSON.stringify(good, null, 2));
console.log(`Built ${good.length} items, left out ${bad.length}`);
