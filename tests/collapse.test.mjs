import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// Node는 번들러가 찾는 상대 경로에 확장자를 요구한다.
const hooks = registerHooks({
  resolve: (specifier, context, nextResolve) => nextResolve(specifier === './collapse-follow' ? specifier + '.ts' : specifier, context),
});
const { createCollapseMotion } = await import('../shared/package-runtime/collapse-motion.ts');
hooks.deregister();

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
  let nested = null;
  const body = { getBoundingClientRect: () => ({ height: inner }), querySelector: () => nested };
  return { nest: on => { nested = on ? {} : null; }, root, body, frames, attrs, measure: n => { current = n; }, resize: n => { inner = n; resize?.(); } };
}

test('펼침과 크기 변경 중에만 본문을 자르고, 크기가 다시 바뀌면 현재 높이에서 이어간다', t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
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
  t.mock.timers.tick(150);
  p.resize(180);
  assert.equal(p.frames[1].cancelled, true);
  assert.equal(p.frames[1].onfinish, null);
  assert.deepEqual(p.frames[2].heights, ['101px', '180px']);
  p.frames[2].onfinish();
  assert.ok(!p.attrs.has('data-animating'));
  dispose();
});

test('안쪽 본문이 움직이거나 크기가 잇따라 바뀌면 새 전환 없이 내용 높이를 따른다', t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const p = panel(t), motion = createCollapseMotion(false);
  const dispose = motion(p.root, p.body, true, false, () => {});
  // 아직 펼치는 중이면 안쪽이 움직여도 펼침 전환을 건너뛰지 않는다.
  p.nest(true);
  p.resize(70);
  assert.equal(p.frames.length, 2);
  p.frames[1].onfinish();
  t.mock.timers.tick(500);
  p.resize(90);
  assert.equal(p.frames.length, 2);
  assert.equal(p.root.style.height, 'auto');
  p.nest(false);
  t.mock.timers.tick(500);
  // 한 번 바뀐 크기는 전환하고, 바로 이어진 변경부터 내용을 따른다.
  p.resize(120);
  assert.equal(p.frames.length, 3);
  t.mock.timers.tick(16);
  p.resize(130);
  assert.equal(p.frames[2].cancelled, true);
  assert.equal(p.frames.length, 3);
  assert.equal(p.root.style.height, 'auto');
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
