import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { executionStatusBadge } from '../shared/package-runtime/execution-status.ts';
import { kjunMessagesKo as m } from '../shared/package-runtime/messages/ko.ts';

const badge = (input) => executionStatusBadge(input, m);

test('built-in statuses map to their tone and words; running alone carries the dot by default', () => {
  assert.deepEqual(badge({ status: 'running' }), { variant: 'primary', text: m.statusRunning, dot: true });
  assert.deepEqual(badge({ status: 'failed' }), { variant: 'danger', text: m.statusFailed, dot: false });
  assert.deepEqual(badge({ status: 'starting' }), { variant: 'primary', text: m.statusStarting, dot: false });
});

test('unknown and missing statuses fall back, and inherited keys are never states', () => {
  assert.deepEqual(badge({ status: 'mystery' }), { variant: 'secondary', text: m.statusUnknown, dot: false });
  assert.deepEqual(badge({ status: null }), { variant: 'secondary', text: m.statusNoRuns, dot: false });
  for (const status of ['constructor', 'toString', '__proto__']) assert.equal(badge({ status }).text, m.statusUnknown);
  assert.equal(badge({ status: 'constructor', states: {} }).variant, 'secondary');
});

test('label wins over every other text', () => {
  assert.equal(badge({ status: 'failed', label: '재시도 필요' }).text, '재시도 필요');
  assert.equal(badge({ status: 'timed_out', label: 'X', states: { timed_out: { label: '시간 초과' } } }).text, 'X');
});

test('indicator picks which states carry the dot', () => {
  const dots = (indicator) => ['queued', 'starting', 'running', 'stopping', 'completed', null].map(status => badge({ status, indicator }).dot);
  assert.deepEqual(dots('running'), [false, false, true, false, false, false]);
  assert.deepEqual(dots('active'), [false, true, true, true, false, false]);
  assert.deepEqual(dots('all'), [true, true, true, true, true, true]);
});

test('states add app statuses and change built-in ones; a state dot overrides the indicator', () => {
  const states = { timed_out: { variant: 'danger', label: '시간 초과' }, paused: { variant: 'warning', label: '일시 정지', dot: true }, completed: { label: '성공' }, running: { dot: false } };
  assert.deepEqual(badge({ status: 'timed_out', states }), { variant: 'danger', text: '시간 초과', dot: false });
  assert.deepEqual(badge({ status: 'paused', states }), { variant: 'warning', text: '일시 정지', dot: true });
  assert.deepEqual(badge({ status: 'completed', states }), { variant: 'success', text: '성공', dot: false });
  assert.equal(badge({ status: 'running', states }).dot, false);
  assert.equal(badge({ status: 'cancelled', states: { cancelled: {} } }).text, m.statusUnknown);
});

test('the three platforms resolve the badge through the shared runtime', async () => {
  for (const file of ['packages/react/src/financial-display.tsx', 'packages/vue3/src/financial-display.tsx', 'packages/native/src/financial-display.tsx']) {
    const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /executionStatusBadge\(/, file);
    assert.doesNotMatch(source, /statusQueued/, file);
  }
});
