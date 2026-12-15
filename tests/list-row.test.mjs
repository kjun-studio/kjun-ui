import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { linkRel, listLinkProps, listRowChevron, listRowChoice, listRowCurrent, listRowEnd, listRowKind, listRowMetrics, listSectionInset, listSectionShape, listSectionSurface, warnListRowProps, warnListSectionProps, warnListSelection, warnListTrailingDescription } from '../shared/package-runtime/list-row.ts';
import { listLeadingGeometry, listRowBleed } from '../shared/package-runtime/list-leading.ts';
import { nodeText } from '../shared/package-runtime/node-text.ts';

test('a switch row wins, a row given selected is a radio, then link, button and static', () => {
  assert.equal(listRowKind({ checked: false, href: '/x', pressable: true }), 'switch');
  assert.equal(listRowKind({ selected: false, pressable: true }), 'radio');
  assert.equal(listRowKind({ selected: false, pressable: true, mode: 'multiple' }), 'checkbox');
  assert.equal(listRowKind({ selected: true, pressable: false }), 'static');
  assert.equal(listRowKind({ href: '/x', pressable: true }), 'link');
  assert.equal(listRowKind({ pressable: true }), 'button');
  assert.equal(listRowKind({ pressable: false }), 'static');
});

test('a section that owns its value selects rows by value and reports the next value', () => {
  const calls = [];
  const single = { mode: 'single', value: 'a', onValueChange: value => calls.push(value) };
  assert.equal(listRowChoice(single, 'a', false).selected, true);
  const other = listRowChoice(single, 'b', true);
  assert.equal(other.selected, false);
  other.press(); listRowChoice(single, 'a').press();
  assert.deepEqual(calls, ['b']);
  // null is "nothing chosen yet", still owned by the section.
  assert.equal(listRowChoice({ mode: 'single', value: null }, 'a').owned, true);
  const multiple = { mode: 'multiple', value: ['a'], onValueChange: value => calls.push(value) };
  listRowChoice(multiple, 'b').press(); listRowChoice(multiple, 'a').press();
  assert.deepEqual(calls.slice(1), [['a', 'b'], []]);
  // Without a section value, or a row value, or a selection mode, the row keeps its own selected.
  for (const [selection, value] of [[{ mode: 'single' }, 'a'], [single, undefined], [{ mode: 'none', value: 'a' }, 'a']])
    assert.deepEqual(listRowChoice(selection, value, true), { selected: true, owned: false, press: undefined });
});

test('an open section has no card; its group or its own variant opens it', () => {
  assert.deepEqual(listSectionShape({ group: 'open', title: 'a' }), { open: true, details: false, corner: 'none', bare: true, outside: false, bleed: false });
  assert.equal(listSectionShape({ variant: 'open', group: 'inset', radius: 'md' }).corner, 'none');
  assert.deepEqual(listSectionShape({ group: 'open', variant: 'default', radius: 'md' }), { open: false, details: false, corner: 'md', bare: false, outside: true, bleed: false });
  assert.equal(listSectionShape({ group: 'inset' }).open, false);
});

test('open rows put built-in icons on a 40px square, and tall leading content reaches into the padding', () => {
  assert.deepEqual(listLeadingGeometry({ custom: false, background: false, open: true }), { size: 'md', width: 40, column: 40, iconSize: 20, tile: true });
  // A sized box under the 40px leading column keeps that column, so an icon square's title lines up with an avatar's.
  assert.deepEqual([listLeadingGeometry({ custom: false, background: true }).width, listLeadingGeometry({ custom: false, background: true }).column], [32, 40]);
  assert.equal(listLeadingGeometry({ size: 'lg', custom: true, background: false }).column, 56);
  assert.equal(listLeadingGeometry({ custom: false, background: false }).column, 24);
  // An explicit size and custom content keep their own geometry in an open section.
  assert.equal(listLeadingGeometry({ size: 'sm', custom: false, background: false, open: true }).width, 32);
  assert.equal(listLeadingGeometry({ custom: true, background: false, open: true }).tile, false);
  // Leading content and switches may reach into the padding up to 6px from the row's edge, whatever their size.
  assert.equal(listRowBleed(16), -10);
  assert.equal(listRowBleed(12), -6);
  assert.equal(listRowBleed(4), 0);
});

test('choice rows draw a mark in open and multiple-choice lists, other chosen rows a check', () => {
  assert.equal(listRowEnd({ kind: 'radio', selected: false, mode: 'single', open: true }), 'mark');
  assert.equal(listRowEnd({ kind: 'checkbox', selected: false, mode: 'multiple', open: false }), 'mark');
  assert.equal(listRowEnd({ kind: 'radio', selected: true, mode: 'single', open: false }), 'check');
  assert.equal(listRowEnd({ kind: 'radio', selected: false, mode: 'single', open: false }), null);
  assert.equal(listRowEnd({ kind: 'static', selected: true, mode: 'none', open: true }), 'check');
});

test('an explicit divider on an open section warns once in development', t => {
  const env = process.env.NODE_ENV, warnings = [];
  process.env.NODE_ENV = 'development';
  t.mock.method(console, 'warn', message => warnings.push(message));
  try {
    warnListSectionProps({ open: false, divider: true });
    warnListSectionProps({ open: true });
    warnListSectionProps({ open: true, divider: false });
    assert.deepEqual(warnings, []);
    warnListSectionProps({ open: true, divider: true });
    warnListSectionProps({ open: true, divider: true });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /^KJUN ListSection: divider has no effect in an open section/);
  } finally { if (env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = env; }
});

test('a trailingDescription that is not drawn warns once in development', t => {
  const env = process.env.NODE_ENV, warnings = [];
  process.env.NODE_ENV = 'development';
  t.mock.method(console, 'warn', message => warnings.push(message));
  try {
    warnListTrailingDescription({ given: false, applies: false, hasTrailing: true, details: false });
    warnListTrailingDescription({ given: true, applies: true, hasTrailing: true, details: false });
    assert.deepEqual(warnings, []);
    warnListTrailingDescription({ given: true, applies: false, hasTrailing: false, details: false });
    warnListTrailingDescription({ given: true, applies: false, hasTrailing: true, details: true });
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /^KJUN ListRow: trailingDescription is a second line under the trailing value/);
  } finally { if (env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = env; }
});

test('a node description and a second end line keep their lines on every platform', () => {
  const css = readFileSync(new URL('../packages/tokens/src/list.css', import.meta.url), 'utf8');
  assert.match(css, /\.kjun-list-trailing\[data-lines\],\.kjun-list-main:has\(\.kjun-list-description\) > \.kjun-list-trailing\[data-lines\]\{display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-start;gap:var\(--_kjun-extension-list-description-gap\)\}/);
  assert.match(css, /\.kjun-list-trailing-value\{[^}]*min-height:var\(--_kjun-list-title-line\)/);
  assert.match(css, /\.kjun-list-trailing-description\{[^}]*color:var\(--_kjun-color-text-tertiary\)/);
  assert.match(css, /\.kjun-list-row:not\(\[data-emphasized\]\) > \.kjun-list-main > \.kjun-list-trailing\[data-lines\] > \.kjun-list-trailing-value\{[^}]*font-weight:var\(--_kjun-type-label-weight\);[^}]*color:var\(--_kjun-color-text\)/);
  for (const platform of ['react', 'vue3', 'native']) {
    const source = readFileSync(new URL(`../packages/${platform}/src/list.tsx`, import.meta.url), 'utf8');
    assert.match(source, /trailingDescription/, platform);
    assert.match(source, /warnListTrailingDescription\(/, platform);
  }
  assert.match(readFileSync(new URL('../packages/react/src/list.tsx', import.meta.url), 'utf8'), /description\?: ReactNode;/);
  assert.match(readFileSync(new URL('../packages/native/src/list.tsx', import.meta.url), 'utf8'), /nodeText\(descriptionNode\)/);
  assert.match(readFileSync(new URL('../packages/vue3/src/list.tsx', import.meta.url), 'utf8'), /slots\.description\?\.\(\)/);
});

test('a busy pressable row spins in place of its end, a switch row and a static row do not', () => {
  assert.equal(listRowEnd({ kind: 'radio', selected: true, mode: 'single', open: true, busy: true }), 'spinner');
  assert.equal(listRowEnd({ kind: 'button', mode: 'none', open: false, busy: true }), 'spinner');
  assert.equal(listRowEnd({ kind: 'link', mode: 'none', open: false, busy: true }), 'spinner');
  assert.equal(listRowEnd({ kind: 'switch', mode: 'none', open: false, busy: true }), null);
  assert.equal(listRowEnd({ kind: 'static', selected: true, mode: 'none', open: false, busy: true }), 'check');
});

test('row metrics follow the section variant and density, like the web row variables', () => {
  assert.deepEqual(listRowMetrics({ open: false, compact: false }), { paddingY: 16, paddingX: 16, gap: 12, minimumHeight: 56, actionsPadding: 16, title: 'label', description: 'caption', trailing: 'body' });
  assert.equal(listRowMetrics({ open: false, compact: true }).minimumHeight, 44);
  assert.equal(listRowMetrics({ open: false, compact: true }).paddingY, 12);
  assert.deepEqual(listRowMetrics({ open: true, compact: false }), { paddingY: 12, paddingX: 12, gap: 14, minimumHeight: 64, actionsPadding: 12, title: 'input', description: 'body', trailing: 'label' });
  assert.equal(listRowMetrics({ open: true, compact: true }).minimumHeight, 56);
  assert.equal(listRowMetrics({ open: true, compact: true }).paddingY, 8);
});

test('a details section reads its rows: 32 tall, body label, label-weight value, density ignored', () => {
  const details = { paddingY: 6, paddingX: 16, gap: 12, minimumHeight: 32, actionsPadding: 16, title: 'body', description: 'caption', trailing: 'label' };
  assert.deepEqual(listRowMetrics({ open: false, compact: false, details: true }), details);
  assert.deepEqual(listRowMetrics({ open: false, compact: true, details: true }), details);
});

test('details is a section variant of its own: never open, a card in an inset group, not inherited from the group', () => {
  assert.deepEqual(listSectionShape({ variant: 'details', title: 'a' }), { open: false, details: true, corner: 'none', bare: true, outside: false, bleed: false });
  assert.deepEqual(listSectionShape({ variant: 'details', group: 'inset' }), { open: false, details: true, corner: 'lg', bare: false, outside: true, bleed: false });
  assert.equal(listSectionShape({ variant: 'details', group: 'open' }).open, false);
  assert.equal(listSectionShape({ group: 'flush' }).details, false);
});

test('density on a details section and a pressable row in one warn once in development', t => {
  const env = process.env.NODE_ENV, warnings = [];
  process.env.NODE_ENV = 'development';
  t.mock.method(console, 'warn', message => warnings.push(message));
  try {
    warnListSectionProps({ open: false, details: true });
    warnListSectionProps({ open: false, details: false, compact: true });
    warnListRowProps({ pressableDetails: false });
    assert.deepEqual(warnings, []);
    warnListSectionProps({ open: false, details: true, compact: true });
    warnListSectionProps({ open: false, details: true, compact: true });
    warnListRowProps({ pressableDetails: true });
    warnListRowProps({ pressableDetails: true });
    assert.equal(warnings.length, 2);
    assert.match(warnings[0], /^KJUN ListSection: density has no effect in a details section/);
    assert.match(warnings[1], /^KJUN ListRow: a details section's rows are 32 tall/);
  } finally { if (env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = env; }
});

test('a section value that would be ignored warns once in development', t => {
  const env = process.env.NODE_ENV, warnings = [];
  process.env.NODE_ENV = 'development';
  t.mock.method(console, 'warn', message => warnings.push(message));
  try {
    warnListSelection({ mode: 'single', value: 'a', handled: true });
    warnListSelection({ mode: 'multiple', value: ['a'], handled: true });
    warnListSelection({ mode: 'single', value: undefined, handled: false });
    assert.deepEqual(warnings, []);
    warnListSelection({ mode: 'none', value: 'a', handled: true });
    warnListSelection({ mode: 'multiple', value: 'a', handled: true });
    warnListSelection({ mode: 'single', value: ['a'], handled: true });
    warnListSelection({ mode: 'single', value: 'a', handled: false });
    warnListSelection({ mode: 'single', value: 'a', handled: false });
    assert.equal(warnings.length, 4);
    assert.match(warnings[0], /^KJUN ListSection: value has no effect without selectionMode/);
    assert.match(warnings[1], /"multiple" takes a list/);
    assert.match(warnings[2], /"single" takes one value/);
    assert.match(warnings[3], /without onValueChange/);
  } finally { if (env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = env; }
});

test('a link row opened in a new tab drops the opener and referrer unless the app gives its own rel', () => {
  assert.equal(linkRel('_blank'), 'noopener noreferrer');
  assert.equal(linkRel('_blank', 'noopener'), 'noopener');
  assert.equal(linkRel(undefined), undefined);
  assert.equal(linkRel('_self'), undefined);
  assert.equal(linkRel(undefined, 'nofollow'), 'nofollow');
});

test('a current row marks its link as the page and other rows as true; switch and choice rows keep their own state', () => {
  assert.equal(listRowCurrent('link', true), 'page');
  assert.equal(listRowCurrent('button', true), 'true');
  assert.equal(listRowCurrent('static', true), 'true');
  for (const kind of ['switch', 'radio', 'checkbox']) assert.equal(listRowCurrent(kind, true), undefined);
  assert.equal(listRowCurrent('link', false), undefined);
});

test('a Native row reads the text of element badges and values, a badge by its label or count', () => {
  const el = (props) => ({ $$typeof: Symbol.for('react.element'), type: () => null, props });
  assert.equal(nodeText('3개월 전'), '3개월 전');
  assert.equal(nodeText(12), '12');
  assert.equal(nodeText(el({ children: 'New' })), 'New');
  assert.equal(nodeText(el({ children: [el({ children: '29,000' }), '원'] })), '29,000 원');
  assert.equal(nodeText(el({ label: '읽지 않은 알림 3개', count: 3 })), '읽지 않은 알림 3개');
  assert.equal(nodeText(el({ count: 120 })), '99+');
  assert.equal(nodeText(el({ count: 0 })), undefined);
  assert.equal(nodeText(el({ name: 'check' })), undefined);
  assert.equal(nodeText(null), undefined);
});

test('a section paints the surface by default, nothing when false, and the muted fill when asked', () => {
  assert.deepEqual(listSectionSurface(), { painted: true, muted: false, attribute: undefined });
  assert.deepEqual(listSectionSurface(true), { painted: true, muted: false, attribute: undefined });
  assert.deepEqual(listSectionSurface(false), { painted: false, muted: false, attribute: 'false' });
  assert.deepEqual(listSectionSurface('muted'), { painted: true, muted: true, attribute: 'muted' });
});

test('a bleeding section is flat, keeps its heading with the rows, and an open one does not bleed', () => {
  assert.deepEqual(listSectionShape({ bleed: true, radius: 'md', title: 'a' }), { open: false, details: false, corner: 'none', bare: true, outside: false, bleed: true });
  assert.deepEqual(listSectionShape({ bleed: true, group: 'inset' }), { open: false, details: false, corner: 'none', bare: false, outside: false, bleed: true });
  assert.equal(listSectionShape({ bleed: true, variant: 'open' }).bleed, false);
  assert.equal(listSectionShape({ bleed: true, variant: 'details' }).bleed, true);
});
test('a bleeding section reaches past the card body padding, or the rows\' own inset outside a card', () => {
  assert.deepEqual(listSectionInset(true, 24, 16), { inset: 24, margin: -24 });
  assert.deepEqual(listSectionInset(true, 12, 16), { inset: 12, margin: -12 });
  assert.deepEqual(listSectionInset(true, null, 16), { inset: 16, margin: -16 });
  assert.deepEqual(listSectionInset(true, Number.NaN, 16), { inset: 16, margin: -16 });
  assert.deepEqual(listSectionInset(false, 24, 16), { inset: 16, margin: 0 });
});
test('web list paddings follow the section inset, which bleed takes from the card body', () => {
  const css = readFileSync(new URL('../packages/tokens/src/list.css', import.meta.url), 'utf8');
  const inset = 'var(--_kjun-list-inset,var(--_kjun-extension-list-padding))';
  assert.match(css, /\.kjun-list-section\{[^}]*--_kjun-list-inset:var\(--_kjun-extension-list-padding\);/);
  assert.match(css, /\.kjun-list-section\{[^}]*--_kjun-list-divider-inset:initial;/);
  assert.ok(css.includes('.kjun-list-section[data-bleed]{--_kjun-list-inset:var(--_kjun-card-body-padding,var(--_kjun-extension-list-padding));margin-inline:calc(-1 * var(--_kjun-list-inset));max-width:none;border-radius:0}'));
  for (const rule of ['--_kjun-list-padding-x:' + inset, '.kjun-list-item{padding:var(--_kjun-extension-list-padding) ' + inset, 'padding-inline:' + inset + '}', '.kjun-list-footer{padding:var(--_kjun-extension-list-footer-gap) ' + inset, 'inset-inline:var(--_kjun-list-divider-inset,' + inset + ') 0'])
    assert.ok(css.includes(rule), rule);
  assert.doesNotMatch(css.replace(/--_kjun-list-inset:var\(--_kjun-extension-list-padding\)/g, ''), /padding-inline:var\(--_kjun-extension-list-padding\)|padding:var\(--_kjun-extension-list-padding\);/);
  const skeleton = readFileSync(new URL('../packages/tokens/src/skeleton.css', import.meta.url), 'utf8');
  assert.equal(skeleton.split(inset).length - 1, 3);
});
test('React, Vue 3 and Native pass bleed to the shared shape; Native rows read the card body inset', () => {
  for (const file of ['packages/react/src/list.tsx', 'packages/vue3/src/list.tsx', 'packages/native/src/list.tsx']) {
    const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.match(source, /bleed: (bleedProp|props\.bleed) \}\)/, file);
  }
  for (const file of ['packages/react/src/list.tsx', 'packages/vue3/src/list.tsx']) assert.match(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), /data-bleed=\{bleed \|\| undefined\}/, file);
  const native = readFileSync(new URL('../packages/native/src/list.tsx', import.meta.url), 'utf8');
  assert.match(native, /listSectionInset\(bleed, useContext\(CardBodyInsetContext\), list\.padding\)/);
  assert.match(native, /const paddingX = sectionInset \?\? m\.paddingX/);
  const card = readFileSync(new URL('../packages/native/src/card.tsx', import.meta.url), 'utf8');
  assert.equal(card.split('<CardBodyInsetContext.Provider value={bodyInset}>').length - 1, 2);
});

test('스위치의 값은 섹션 선택을 변경하지 않고 화살표와 선택 표시를 그리지 않는다', () => {
  for (const mode of ['multiple', 'single']) for (const checked of [false, true]) {
    const selection = { mode, value: mode === 'multiple' ? ['a'] : 'a' };
    assert.deepEqual(listRowChoice(selection, 'a', undefined, checked), { selected: undefined, press: undefined, owned: false });
    assert.equal(listRowEnd({ kind: 'switch', selected: true, mode, open: true }), null);
    assert.equal(listRowChevron('switch', false, true, 'end'), undefined);
  }
});

test('이동 행에서만 제목 옆 화살표를 사용한다', () => {
  for (const kind of ['link', 'button']) {
    assert.equal(listRowChevron(kind, false, true, 'title'), 'title');
    assert.equal(listRowChevron(kind, false, true, 'end'), 'end');
    assert.equal(listRowChevron(kind, false, false, 'title'), undefined);
  }
  assert.equal(listRowChevron('button', true, true, 'title'), undefined);
  assert.equal(listRowChevron('radio', false, true, 'title'), 'end');
});

test('링크는 처리 중 주소만 빼고 비활성일 때는 Tab 순서에서도 빠진다', () => {
  assert.deepEqual(listLinkProps('/x', false, false), { href: '/x', role: undefined, tabIndex: undefined });
  assert.deepEqual(listLinkProps('/x', false, true), { href: undefined, role: 'link', tabIndex: 0 });
  for (const busy of [true, false]) assert.deepEqual(listLinkProps('/x', true, busy), { href: undefined, role: 'link', tabIndex: undefined });
});
