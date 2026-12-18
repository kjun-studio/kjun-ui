import test from 'node:test';
import assert from 'node:assert/strict';
import { drawerFrame, keyboardEvents, keyboardOverlap } from '../shared/package-runtime/drawer-geometry.ts';

const base = { windowHeight: 800, safeAreaTop: 40, safeAreaBottom: 30, keyboard: 0 };

test('keyboardOverlap measures only the part of the window the keyboard covers', () => {
  assert.equal(keyboardOverlap(800, 500), 300);
  // Android already resized the window: the keyboard starts at its bottom edge.
  assert.equal(keyboardOverlap(500, 500), 0);
  assert.equal(keyboardOverlap(800, 900), 0);
});

test('a side drawer fills what the keyboard leaves and pads both safe areas', () => {
  assert.deepEqual(drawerFrame(base), { height: 800, paddingTop: 40, paddingBottom: 30 });
  // The keyboard covers the bottom safe area while it shows.
  assert.deepEqual(drawerFrame({ ...base, keyboard: 300 }), { height: 500, paddingTop: 40, paddingBottom: 0 });
});

test('iOS and Android lift the drawer for the keyboard; the web has none', () => {
  assert.deepEqual(keyboardEvents('ios'), { show: 'keyboardWillShow', hide: 'keyboardWillHide' });
  // Edge-to-edge Android windows no longer resize for the keyboard, and Android only reports after it moves.
  assert.deepEqual(keyboardEvents('android'), { show: 'keyboardDidShow', hide: 'keyboardDidHide' });
  assert.equal(keyboardEvents('web'), null);
});

test('measured against the modal root, a resized Android window does not lift twice', () => {
  // Edge-to-edge: the root keeps the full screen and the keyboard covers its bottom.
  assert.equal(keyboardOverlap(800, 500), 300);
  // adjustResize still applies: the root already stops at the keyboard (or above it, below the status bar).
  assert.equal(keyboardOverlap(476, 500), 0);
});

test('Native Drawer, Sheet and Modal windows start at the screen top, where keyboard overlap is measured from', async () => {
  // keyboardOverlap compares the root height with a screen coordinate, so the root must begin at y=0 on Android.
  const { readFileSync } = await import('node:fs');
  for (const file of ['drawer.tsx', 'sheet.tsx', 'modal.tsx']) {
    const source = readFileSync(new URL('../packages/native/src/' + file, import.meta.url), 'utf8');
    const tag = source.match(/<ScopedNativeModal[\s\S]*?\n\s*>/)?.[0] ?? '';
    assert.match(tag, /\bstatusBarTranslucent\b/, file);
  }
});
