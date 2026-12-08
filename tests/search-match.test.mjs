import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const output = await build({ entryPoints: ['shared/package-runtime/search-match.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const { searchMatch } = await import('data:text/javascript;base64,' + Buffer.from(output.outputFiles[0].contents).toString('base64'));

test('the first match splits the label, ignoring case', () => {
  assert.deepEqual(searchMatch('두 번째 자산', '자산'), ['두 번째 ', '자산', '']);
  assert.deepEqual(searchMatch('Apple AAPL', 'aapl'), ['Apple ', 'AAPL', '']);
  assert.deepEqual(searchMatch('자산 자산', '자산'), ['', '자산', ' 자산']);
});

test('no match, an empty query or a blank one leaves the label plain', () => {
  assert.equal(searchMatch('두 번째 자산', '주식'), null);
  assert.equal(searchMatch('두 번째 자산', ''), null);
  assert.equal(searchMatch('두 번째 자산', '  '), null);
  assert.deepEqual(searchMatch('두 번째 자산', ' 자산 '), ['두 번째 ', '자산', '']);
});

test('a case fold that changes the length keeps the label plain', () => {
  assert.equal(searchMatch('İstanbul', 'stan'), null);
});
