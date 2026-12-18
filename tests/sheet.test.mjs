import test from 'node:test';
import assert from 'node:assert/strict';
import { sheetDetentList, sheetInitialDetent, sheetStops, sheetStopHeight, sheetRelease, sheetDragHeight, sheetDragFade, sheetNextDetent }
  from '../shared/package-runtime/sheet-detents.ts';
import { sheetFrame, sheetOverlayVars } from '../shared/package-runtime/sheet-geometry.ts';

const sizes = { content: 300, window: 800, full: 712, halfRatio: 0.5 };

test('detents keep the valid names in order and fall back to auto', () => {
  assert.deepEqual(sheetDetentList(undefined), ['auto']);
  assert.deepEqual(sheetDetentList([]), ['auto']);
  assert.deepEqual(sheetDetentList(['half', 'nope', 'full', 'half']), ['half', 'full']);
  assert.equal(sheetInitialDetent(['auto', 'full'], 'full'), 'full');
  assert.equal(sheetInitialDetent(['auto', 'full'], 'half'), 'auto');
});

test('stops are sorted by height, clamped to the limit, and merge detents of the same height', () => {
  assert.deepEqual(sheetStops(['full', 'auto', 'half'], sizes), [
    { detent: 'auto', height: 300 }, { detent: 'half', height: 400 }, { detent: 'full', height: 712 }]);
  // Content taller than the limit stops at the limit, where full already is.
  assert.deepEqual(sheetStops(['auto', 'full'], { ...sizes, content: 1200 }), [{ detent: 'auto', height: 712 }]);
  // A short window: half cannot pass the limit.
  assert.deepEqual(sheetStops(['half'], { ...sizes, window: 2000 }), [{ detent: 'half', height: 712 }]);
  const stops = sheetStops(['auto', 'full'], { ...sizes, content: 1200 });
  assert.equal(sheetStopHeight(stops, 'full'), 712);
});

test('a slow release settles on the nearest stop or dismisses past the distance below the lowest', () => {
  const stops = sheetStops(['auto', 'half', 'full'], sizes);
  const release = (height, velocity = 0, dismissible = true) => sheetRelease({ stops, height, velocity, distance: 64, dismissible });
  assert.equal(release(380), 'half');
  assert.equal(release(600), 'full');
  assert.equal(release(260), 'auto');
  assert.equal(release(236), 'dismiss');
  assert.equal(release(100, 0, false), 'auto');
});

test('a flick moves one stop past the released height in its direction', () => {
  const stops = sheetStops(['auto', 'half', 'full'], sizes);
  const release = (height, velocity, dismissible = true) => sheetRelease({ stops, height, velocity, distance: 64, dismissible });
  assert.equal(release(690, 0.8), 'half');
  assert.equal(release(390, 0.8), 'auto');
  assert.equal(release(290, 0.8), 'dismiss');
  assert.equal(release(290, 0.8, false), 'auto');
  assert.equal(release(320, -0.8), 'half');
  assert.equal(release(705, -0.8), 'full');
});

test('a drag follows the pointer between nothing and the highest stop, thinning the backdrop below the lowest', () => {
  assert.equal(sheetDragHeight(300, -100, 712), 400);
  assert.equal(sheetDragHeight(300, -900, 712), 712);
  assert.equal(sheetDragHeight(300, 500, 712), 0);
  assert.equal(sheetDragFade(400, 300), 1);
  assert.equal(sheetDragFade(150, 300), 0.5);
  assert.equal(sheetDragFade(0, 300), 0);
});

test('the handle steps up through the stops and wraps to the lowest', () => {
  const stops = sheetStops(['auto', 'half', 'full'], sizes);
  assert.equal(sheetNextDetent(stops, 'auto'), 'half');
  assert.equal(sheetNextDetent(stops, 'half'), 'full');
  assert.equal(sheetNextDetent(stops, 'full'), 'auto');
});

test('the sheet frame clears the top safe area plus the gap and makes room for the keyboard', () => {
  const base = { windowHeight: 800, safeAreaTop: 40, safeAreaBottom: 30, gap: 48, keyboard: 0 };
  assert.deepEqual(sheetFrame(base), { maxHeight: 712, paddingBottom: 30, lift: 0 });
  assert.equal(sheetFrame({ ...base, maxHeight: 300 }).maxHeight, 300);
  assert.equal(sheetFrame({ ...base, maxHeight: 2000 }).maxHeight, 800);
  assert.deepEqual(sheetFrame({ ...base, keyboard: 300 }), { maxHeight: 412, paddingBottom: 0, lift: 300 });
  assert.deepEqual(sheetOverlayVars({ safeArea: false, maxHeight: 400 }), {
    '--_kjun-sheet-safe-top': '0px', '--_kjun-sheet-safe-bottom': '0px', '--_kjun-sheet-max-height': 'min(400px, 100dvh)' });
});
