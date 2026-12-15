import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const swatchGroupUrl = new URL('../shared/package-runtime/swatch-group.ts', import.meta.url);
// Node needs an explicit extension for the runtime's bundler-resolved color import.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    const isSwatchColor = context.parentURL === swatchGroupUrl.href && specifier === './color';
    return nextResolve(isSwatchColor ? './color.ts' : specifier, context);
  },
});
const { swatchAddVariant, swatchColumnBasis, swatchColumnGap, swatchContent, swatchInk, swatchShape, swatchSize } = await import('../shared/package-runtime/swatch-group.ts');
hooks.deregister();

const option = { value: 'sample', label: 'Sample' };
const readTokenFile = (path) => readFileSync(new URL(`../packages/tokens/src/${path}`, import.meta.url), 'utf8');

test('swatch content prefers icon, then text, then a check when selected', () => {
  assert.equal(swatchContent({ ...option, icon: 'star' }, true), 'icon');
  assert.equal(swatchContent({ ...option, icon: 'star' }, false), 'icon');
  assert.equal(swatchContent({ ...option, icon: 'star', text: '나' }, false), 'icon');
  assert.equal(swatchContent({ ...option, text: '나' }, true), 'text');
  assert.equal(swatchContent({ ...option, text: '나', image: 'a.png' }, true), 'text');
  assert.equal(swatchContent({ ...option, image: 'a.png', color: '#fff' }, true), 'image');
  assert.equal(swatchContent({ ...option, image: 'a.png' }, false), 'image');
  assert.equal(swatchContent({ ...option, color: '#fff' }, true), 'check');
  assert.equal(swatchContent({ ...option, color: '#fff' }, false), 'none');
  assert.equal(swatchContent(option, true), 'check');
});

test('swatch ink reads hex colors, defaults other colors to dark and honors an explicit ink', () => {
  assert.equal(swatchInk({ ...option, color: '#111111' }), 'light');
  assert.equal(swatchInk({ ...option, color: '#f3b4c4' }), 'dark');
  assert.equal(swatchInk({ ...option, color: '#000' }), 'light');
  assert.equal(swatchInk({ ...option, color: '#000F' }), 'light');
  assert.equal(swatchInk({ ...option, color: '#000000FF' }), 'light');
  assert.equal(swatchInk({ ...option, color: '000' }), 'dark');
  assert.equal(swatchInk({ ...option, color: 'var(--x)' }), 'dark');
  assert.equal(swatchInk({ ...option, color: 'rgb(0,0,0)' }), 'dark');
  assert.equal(swatchInk({ ...option, color: 'rgb(0,0,0)', ink: 'light' }), 'light');
  assert.equal(swatchInk({ ...option, color: '#fff', ink: 'light' }), 'light');
  assert.equal(swatchInk(option), undefined);
  assert.equal(swatchInk({ ...option, ink: 'light' }), undefined);
});

test('column basis divides the width among positive integer columns to six decimal places', () => {
  assert.equal(swatchColumnBasis(1), '100%');
  assert.equal(swatchColumnBasis(5), '20%');
  assert.equal(swatchColumnBasis(3), '33.333333%');
  assert.equal(swatchColumnBasis(6), '16.666667%');
  for (const columns of [0, -1, NaN, undefined, 2.5, Infinity]) {
    assert.equal(swatchColumnBasis(columns), undefined, String(columns));
  }
});

test('견본과 양쪽 링을 수용하는 폭에서만 지정한 열 수를 사용한다', () => {
  const { size, ringWidth, ringGap } = JSON.parse(readTokenFile('tokens.json')).extensions.swatchGroup;
  const outset = ringWidth + ringGap;
  for (const side of Object.values(size)) {
    const minimum = (side + 2 * outset) * 5;
    assert.equal(swatchColumnGap(minimum - 0.25, 5, side, outset), undefined);
    assert.equal(swatchColumnGap(minimum, 5, side, outset), 2 * outset);
  }
  assert.equal(swatchColumnGap(260, 5, size.md, outset), 12);
  assert.equal(swatchColumnGap(180, 5, size.md, outset), undefined);
  assert.equal(swatchColumnGap(undefined, 5, size.md, outset), undefined);
  assert.equal(swatchColumnGap(260, 2.5, size.md, outset), undefined);
});

test('swatch size accepts the three supported sizes and defaults to md', () => {
  assert.equal(swatchSize('sm'), 'sm');
  assert.equal(swatchSize('md'), 'md');
  assert.equal(swatchSize('lg'), 'lg');
  assert.equal(swatchSize('xl'), 'md');
  assert.equal(swatchSize(undefined), 'md');
});

test('swatch shape accepts square and defaults to circle', () => {
  assert.equal(swatchShape('square'), 'square');
  assert.equal(swatchShape('circle'), 'circle');
  assert.equal(swatchShape(undefined), 'circle');
  assert.equal(swatchShape('round'), 'circle');
  assert.equal(swatchAddVariant('filled'), 'filled');
  assert.equal(swatchAddVariant('dashed'), 'dashed');
  assert.equal(swatchAddVariant(undefined), 'dashed');
  assert.equal(swatchAddVariant('solid'), 'dashed');
});

test('swatch group tokens publish dimensions, spacing and the shared color-picker ring', () => {
  const { extensions, border } = JSON.parse(readTokenFile('tokens.json'));
  const { swatchGroup, colorPicker } = extensions;
  assert.deepEqual(swatchGroup.size, { sm: 32, md: 40, lg: 48 });
  assert.deepEqual(swatchGroup.iconSize, { sm: 16, md: 16, lg: 20 });
  assert.deepEqual(swatchGroup.textSize, { sm: 14, md: 16, lg: 24 });
  assert.equal(swatchGroup.gap, 8);
  assert.equal(swatchGroup.rowGap, 10);
  assert.equal(swatchGroup.ringWidth, colorPicker.ringWidth);
  assert.equal(swatchGroup.ringGap, colorPicker.ringGap);
  assert.equal(swatchGroup.addBorderWidth, border.controlWidth);
  assert.deepEqual(swatchGroup.squareRadius, { sm: 8, md: 10, lg: 12 });
});
