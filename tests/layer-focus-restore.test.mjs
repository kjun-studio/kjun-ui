import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const output = await build({ entryPoints: ['shared/package-runtime/use-layer.tsx'], bundle: true, write: false, format: 'esm', platform: 'node',
  define: { 'process.env.NODE_ENV': '"production"' } });
const { restoreFocus } = await import('data:text/javascript;base64,' + Buffer.from(output.outputFiles[0].contents).toString('base64'));

// A page whose frames run by hand: react-aria may lift `inert` only after the frame that restores focus.
function page(t) {
  const frames = [], body = {}, before = { document: globalThis.document, requestAnimationFrame: globalThis.requestAnimationFrame };
  const document = globalThis.document = { body, activeElement: body };
  globalThis.requestAnimationFrame = run => frames.push(run);
  t.after(() => { for (const key in before) if (before[key] === undefined) delete globalThis[key]; else globalThis[key] = before[key]; });
  const element = (inert = false) => {
    const node = { inert, isConnected: true, matches: () => true, querySelector: () => null, closest: () => node.inert ? node : null, focus: () => { document.activeElement = node; } };
    return node;
  };
  return { document, body, element, frames, frame: () => frames.splice(0).forEach(run => run()) };
}
const state = root => ({ entries: new Map(), topWindow: () => root && { root } });

test('a trigger that is still inert gets focus back once the closing popup releases it', t => {
  const { document, body, element, frame, frames } = page(t), trigger = element(true);
  restoreFocus(trigger, state(), 'menu');
  frame();
  assert.equal(document.activeElement, body);
  trigger.inert = false;
  frame();
  assert.equal(document.activeElement, trigger);
  assert.equal(frames.length, 0);
});

test('waiting for an inert trigger never takes focus from where the user moved it', t => {
  const { document, element, frame, frames } = page(t), trigger = element(true), other = element();
  restoreFocus(trigger, state(), 'menu');
  frame();
  other.focus();
  trigger.inert = false;
  frame();
  assert.equal(document.activeElement, other);
  assert.equal(frames.length, 0);
});

test('a trigger that stays inert gives up and focuses the window on top', t => {
  const { document, element, frame, frames } = page(t), root = element();
  restoreFocus(element(true), state(root), 'menu');
  for (let count = 0; count < 20 && frames.length; count++) frame();
  assert.equal(document.activeElement, root);
  assert.equal(frames.length, 0);
});
