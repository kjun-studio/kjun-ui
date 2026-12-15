import test from 'node:test';
import assert from 'node:assert/strict';
import { createCollapseMotion } from '../shared/package-runtime/collapse-motion.ts';

function panel(t) {
  let resize;
  const old = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe() {}
    disconnect() { resize = undefined; }
  };
  t.after(() => { if (old) globalThis.ResizeObserver = old; else delete globalThis.ResizeObserver; });
  const frames = [], attrs = new Set();
  let inner = 64, current = 64;
  const root = {
    style: {}, getBoundingClientRect: () => ({ height: current }),
    setAttribute: key => attrs.add(key), removeAttribute: key => attrs.delete(key),
    animate(keyframes) {
      const animation = { heights: keyframes.map(frame => frame.height), cancel() { this.cancelled = true; } };
      frames.push(animation);
      return animation;
    },
  };
  const body = { getBoundingClientRect: () => ({ height: inner }) };
  return { root, body, frames, attrs, measure: n => { current = n; }, resize: n => { inner = n; resize?.(); } };
}

test('펼침과 크기 변경 중에만 본문을 자르고, 크기가 다시 바뀌면 현재 높이에서 이어간다', t => {
  const p = panel(t), motion = createCollapseMotion(false);
  const dispose = motion(p.root, p.body, true, false, () => {});
  assert.deepEqual(p.frames[0].heights, ['0px', '64px']);
  assert.ok(p.attrs.has('data-animating'));
  p.frames[0].onfinish();
  assert.equal(p.root.style.height, 'auto');
  assert.ok(!p.attrs.has('data-animating'));
  p.resize(160);
  assert.deepEqual(p.frames[1].heights, ['64px', '160px']);
  p.measure(101);
  p.resize(180);
  assert.equal(p.frames[1].cancelled, true);
  assert.equal(p.frames[1].onfinish, null);
  assert.deepEqual(p.frames[2].heights, ['101px', '180px']);
  p.frames[2].onfinish();
  assert.ok(!p.attrs.has('data-animating'));
  dispose();
});

test('닫는 중에 본문 크기 변경을 무시하고 반전 시 이전 완료 처리를 취소한다', t => {
  const p = panel(t), motion = createCollapseMotion(true);
  const dispose = motion(p.root, p.body, false, false, () => assert.fail('취소된 닫기'));
  p.resize(160);
  assert.equal(p.frames.length, 1);
  p.measure(22);
  dispose();
  assert.equal(p.frames[0].onfinish, null);
  const stop = motion(p.root, p.body, true, false, () => {});
  assert.deepEqual(p.frames[1].heights, ['22px', '160px']);
  stop();
});

test('동작 줄이기를 해제해도 닫힌 본문은 다시 전환하지 않는다', t => {
  const p = panel(t), motion = createCollapseMotion(true);
  motion(p.root, p.body, false, true, () => {})();
  motion(p.root, p.body, false, false, () => {})();
  assert.equal(p.frames.length, 0);
  assert.equal(p.root.style.height, '0px');
  assert.ok(!p.attrs.has('data-animating'));
});
