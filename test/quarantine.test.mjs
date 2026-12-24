import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { split } from '../scripts/lib.mjs';

test('only the broken item is held back', () => {
  const root = mkdtempSync(join(tmpdir(), 'cat-'));
  mkdirSync(join(root, 'images'));
  writeFileSync(join(root, 'images/a.svg'), '<svg/>');
  const ok = { id: 'a', name: 'A', price: 1, description: 'd', image: 'images/a.svg' };
  const { good, bad } = split([ok, { ...ok, id: 'b', price: -1 }, { ...ok, id: 'c' }], root);
  assert.deepStrictEqual(good.map(p => p.id), ['a', 'c']);
  assert.deepStrictEqual(bad.map(p => p.id), ['b']);
});
