import test from 'node:test';
import assert from 'node:assert/strict';
import { definitions, targets } from '../shared/accessibility-guides/index.mjs';
import { validateDefinitions, validateRun, initialResult, json } from '../scripts/a11y/records.mjs';
import { apiAnchor, relatedApiAnchor } from '../apps/docs/lib/api-anchor.ts';
const defs = definitions();
const [catalog, api, navigation] = await Promise.all(['shared/component-catalog.json', 'apps/docs/lib/generated/api-reference.json', 'shared/docs-navigation.json'].map(json));

test('all 106 targets, including public components and feedback, have explicit platform/item/check/API mappings', () => {
  assert.equal(targets.length, 106); assert.equal(defs.length, 954);
  validateDefinitions(defs, catalog, api, navigation);
  for (const def of defs) {
    if (!def.applicable) assert.ok(def.reason.length > 20);
    if (def.platform === 'native') assert.match(def.platformNote, /Native Web.*iOS·Android.*VoiceOver·TalkBack/);
  }
});
test('documentation rejects missing platforms/items, invented API/check IDs and missing N/A/parent reasons', () => {
  const invalid = (change, pattern) => { const next = structuredClone(defs); change(next); assert.throws(() => validateDefinitions(next, catalog, api, navigation), pattern); };
  invalid(next => next.pop(), /missing\/duplicate item/);
  invalid(next => next.push(next[0]), /missing\/duplicate item/);
  invalid(next => { next[0].id = 'render-passed'; }, /invalid check ID/);
  invalid(next => { next[0].api = ['inventedPalette']; }, /invalid API/);
  invalid(next => { next.find(def => !def.applicable).reason = ''; }, /not-applicable reason/);
  invalid(next => { next.find(def => def.component === 'KjunTabPane').scenario.parent = ''; }, /parent context/);
});
function record() {
  const date = '2026-09-14T03:00:00.000Z';
  return { schemaVersion: 1, id: 'a11y-20260914T030000000Z-12345678', startedAt: date, finishedAt: date, definitionHash: 'hash',
    environment: { node: 'v24', os: 'test fixture only', playwright: 'test fixture only' }, packages: [{ name: '@kjun-ui/react', version: '0.2.0', integrity: 'hash' }],
    devices: { ios: 'not-run', android: 'not-run' }, screenReader: 'not-run',
    results: defs.map(def => ({ ...initialResult(def), startedAt: def.applicable ? date : null, finishedAt: def.applicable ? date : null })) };
}
test('failure and skipped records remain valid, while contradictory or incomplete results are rejected', () => {
  const run = record(); run.results[0].status = 'failed'; run.results[0].reason = 'Assertion failure';
  validateRun(run, defs);
  const invalid = (change, pattern) => { const next = structuredClone(run); change(next); assert.throws(() => validateRun(next, defs), pattern); };
  invalid(next => next.results.pop(), /missing current check/);
  invalid(next => { next.results[0].reason = null; }, /missing failure/);
  invalid(next => { next.results[0].status = 'not-applicable'; }, /applicability/);
  invalid(next => { next.results[0].startedAt = null; }, /execution time/);
  invalid(next => { next.devices.ios = 'passed'; }, /cannot claim device/);
  invalid(next => { next.results[0].expected = 'rendered'; }, /definition mismatch/);
});
test('public guidance contains only display fields and preserves platform-specific API anchors', async () => {
  const generated = await json('apps/docs/lib/generated/accessibility.json');
  assert.deepEqual(Object.keys(generated), ['definitions']);
  assert.deepEqual(generated.definitions, defs.map(def => ({
    component: def.component, platform: def.platform, item: def.item, label: def.label,
    behavior: def.behavior, responsibility: def.responsibility, platformNote: def.platformNote,
    api: def.api, applicable: def.applicable,
  })));
  assert.equal(apiAnchor('react', 'props', 'ariaLabel'), 'api-react-props-ariaLabel');
});

test('each accessibility link targets the API table containing its member', () => {
  for (const def of defs) {
    const feedback = def.component === 'KjunFeedbackProvider';
    const contract = (feedback ? api.feedback : api.components[def.component])[def.platform];
    const groups = feedback ? ['methods', 'options'] : def.platform === 'vue3' ? ['props', 'events', 'slots'] : ['props'];
    for (const member of def.api) {
      const group = groups.find(key => contract[key].some(entry => entry.name === member));
      assert.ok(group, def.id + ': ' + member);
      assert.equal(relatedApiAnchor(def.platform, contract, member), apiAnchor(def.platform, group, member));
    }
  }
});
