import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindLongPress } from '../shared/package-runtime/long-press.ts';

function setup(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const doc = Object.assign(new EventTarget(), { defaultView: new EventTarget() });
  const node = Object.assign(new EventTarget(), { ownerDocument: doc, isConnected: true });
  let count = 0;
  const dispose = bindLongPress(node, () => { count++; });
  t.after(dispose);
  const fire = (target, type, fields) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), fields));
  const pointer = (type, fields) => fire(type === 'pointerdown' ? node : doc, type,
    { isPrimary: true, pointerId: 2, button: 0, pointerType: 'touch', clientX: 0, clientY: 0, ...fields });
  return { doc, node, dispose, fire, pointer, count: () => count, tick: ms => t.mock.timers.tick(ms) };
}

test('holds fire once at 500ms and leave the next ordinary tap alone', t => {
  const { pointer, count, tick, fire, node } = setup(t);
  pointer('pointerdown');
  pointer('pointermove', { clientX: 6, clientY: 8 });
  tick(499);
  assert.equal(count(), 0);
  tick(1);
  assert.equal(count(), 1);
  assert.equal(fire(node, 'contextmenu', { button: 2 }), false);
  tick(1000);
  pointer('pointerup');
  assert.equal(fire(node, 'click', { detail: 1 }), false);
  assert.equal(count(), 1);
  pointer('pointerdown');
  tick(100);
  pointer('pointerup');
  assert.equal(fire(node, 'click', { detail: 1 }), true);
  tick(600);
  assert.equal(count(), 1);
});

test('movement, scrolling, release, cancellation, blur and detachment cancel pending holds', t => {
  const { pointer, count, tick, fire, doc, node, dispose } = setup(t);
  for (const cancel of [
    () => pointer('pointermove', { clientX: 8, clientY: 8 }),
    () => fire(doc, 'scroll'), () => pointer('pointerup'), () => pointer('pointercancel'),
    () => fire(doc.defaultView, 'blur'), () => fire(doc, 'pointerdown', { pointerId: 3 }),
    () => fire(node, 'dragstart'), dispose,
  ]) {
    pointer('pointerdown');
    tick(300);
    cancel();
    tick(500);
    assert.equal(count(), 0, String(cancel));
    pointer('pointerup');
  }
  assert.equal(fire(node, 'contextmenu', { button: 2 }), true);
});

test('a consumed press stays consumed after listener removal, without blocking keyboard clicks', t => {
  const { node, pointer, tick, fire, dispose } = setup(t);
  pointer('pointerdown');
  tick(500);
  dispose();
  pointer('pointerup');
  assert.equal(fire(node, 'click', { detail: 0 }), true);
  assert.equal(fire(node, 'click', { detail: 1 }), false);
  assert.equal(fire(node, 'click', { detail: 1 }), true);
});

test('right click and Shift+Enter are alternatives, key repeat and secondary pointers are ignored', t => {
  const { pointer, count, tick, fire, node } = setup(t);
  pointer('pointerdown', { isPrimary: false });
  tick(600);
  pointer('pointerdown', { button: 2, pointerType: 'mouse' });
  assert.equal(fire(node, 'contextmenu', { button: 2 }), false);
  assert.equal(fire(node, 'keydown', { key: 'Enter', shiftKey: true }), false);
  assert.equal(fire(node, 'keydown', { key: 'Enter', shiftKey: true, repeat: true }), false);
  assert.equal(fire(node, 'keydown', { key: 'Enter' }), true);
  tick(600);
  assert.equal(count(), 2);
});
