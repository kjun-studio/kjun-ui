import test from 'node:test';
import assert from 'node:assert/strict';
import { ciCommand } from '../scripts/ci-profiles.mjs';
import { planBrowserTests, smokeFiles as browserSmoke } from '../scripts/browser-test-profiles.mjs';
import { planDocsTests, smokeFiles as docsSmoke } from '../scripts/docs-test-profiles.mjs';

test('push defaults to smoke and shared scopes run a single full suite', () => {
  for (const suite of /** @type {const} */ (['browser', 'docs'])) {
    assert.deepEqual(ciCommand(suite), ['test:' + suite + ':smoke']);
    assert.deepEqual(ciCommand(suite, 'select,runtime'), ['test:' + suite + ':full']);
    assert.throws(() => ciCommand(suite, 'unknown'));
  }
});

test('manual scopes include smoke once and retain all related files', () => {
  for (const [suite, plan, smoke] of /** @type {const} */ ([
    ['browser', planBrowserTests, browserSmoke], ['docs', planDocsTests, docsSmoke],
  ])) {
    const [script, separator, ...args] = ciCommand(suite, 'button,select');
    assert.equal(script, 'test:' + suite + ':related');
    assert.equal(separator, '--');
    const files = plan(['--profile', 'related', ...args]).args.slice(3);
    const expected = plan(['--profile', 'related', 'button,select']).args.slice(3);
    assert.deepEqual(new Set(files), new Set([...expected, ...smoke]));
    assert.equal(files.length, new Set(files).size);
  }
});

test('docs file selection only accepts existing spec names and preserves smoke', () => {
  assert.deepEqual(ciCommand('docs', '', 'docs-kjun.spec.ts,docs-http.spec.ts'),
    ['test:docs:smoke', '--', 'tests/browser/docs/docs-http.spec.ts']);
  for (const file of ['--workers=4', '../expanded.spec.ts', 'missing.spec.ts', '.*', 'docs-http.spec.ts,']) {
    assert.throws(() => ciCommand('docs', '', file));
  }
});
