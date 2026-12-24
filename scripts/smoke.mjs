// Visits the site like a shopper. No URL given: serves dist/ on this computer first.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

let base = process.argv[2], server;
if (!base) {
  const types = { '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
  server = createServer(async (req, res) => {
    let path = normalize(new URL(req.url, 'http://x').pathname);
    if (path === '/') path = '/index.html';
    try { const body = await readFile(join('dist', path)); res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}`;
}
const get = async path => {
  const res = await fetch(new URL(path, base.endsWith('/') ? base : base + '/'));
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  return res;
};
try {
  const html = await (await get('')).text();
  const items = await (await get('products.json')).json();
  if (!items.length) throw new Error('catalog is empty');
  for (const p of items) {
    if (!html.includes(`data-id="${p.id}"`)) throw new Error(`not on page: ${p.id}`);
    await get(p.image);
  }
  console.log(`Smoke test passed: ${items.length} items and images load`);
} catch (e) { console.error('Smoke test failed:', e.message); process.exitCode = 1; }
finally { server?.close(); }
