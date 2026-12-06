import { expect, test, type Locator, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';
import {
  addLabel, addPanelId, customOption, emojiOptions, groupLabels, initialSwatchLog, inkOptions,
  longTextOptions, paletteOptions, wrapOptions,
} from '../fixtures/swatch-group-values';

const group = (page: Page, id: string, name?: string) => page.getByTestId(id).getByRole('radiogroup', { name, exact: true });
const radios = (page: Page, id: string) => group(page, id).getByRole('radio');
const add = (container: Locator) => container.getByRole('button', { name: addLabel, exact: true });
const log = (page: Page, changes = 0, last: string | null = null, adds = 0) =>
  expect(page.getByTestId('log')).toHaveText(JSON.stringify({ ...initialSwatchLog, last, changes, adds }));
const boxes = (container: Locator) => container.evaluate(root => [...root.children].map(child => {
  const { x, y, width, height } = child.getBoundingClientRect();
  const cornerRadius = getComputedStyle(child).borderTopLeftRadius;
  const radius = parseFloat(cornerRadius) * (cornerRadius.endsWith('%') ? width / 100 : 1);
  return { x, y, width, height, radius };
}));
const roleColor = (page: Page, role: string) => page.locator('body').evaluate((body, role) => {
  const probe = body.ownerDocument.createElement('span');
  probe.style.color = `var(--kjun-${role})`;
  body.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}, role);
const ringUses = async (page: Page, swatch: Locator, role: string) => {
  const color = await roleColor(page, role);
  await expect.poll(() => swatch.evaluate(element => getComputedStyle(element).boxShadow)).toContain(color);
};

for (const platform of ['react', 'vue3', 'native']) {
  test.describe(platform, () => {
    const errors: string[] = [];
    test.beforeEach(async ({ page }) => {
      errors.length = 0;
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width: 1024, height: 1000 });
      await openFixture(page, platform, '', 'swatch-group');
    });
    test.afterEach(() => { expect(errors).toEqual([]); });

    test('sizes follow tokens', async ({ page }) => {
      for (const [id, size] of [['palette', 40], ['emoji', 48]] as const) {
        await expect(radios(page, id).first()).toBeVisible();
        for (const cell of await boxes(group(page, id))) {
          expect(cell.width).toBe(size);
          expect(cell.height).toBe(size);
          expect(cell.radius).toBeGreaterThanOrEqual(size / 2);
        }
      }
    });

    test('columns center cells', async ({ page }) => {
      const palette = group(page, 'palette', groupLabels.palette);
      await expect(palette.getByRole('radio')).toHaveCount(10);
      const gapBetweenRows = (cells: Awaited<ReturnType<typeof boxes>>) => cells[5].y - cells[0].y - cells[0].height;
      await expect.poll(async () => gapBetweenRows(await boxes(palette))).toBeCloseTo(10, 0);
      const cells = await boxes(palette);
      const firstRow = cells.filter(cell => Math.abs(cell.y - cells[0].y) < 1);
      expect(firstRow).toHaveLength(5);
      const centers = firstRow.map(cell => cell.x + cell.width / 2);
      const spacing = centers[1] - centers[0];
      expect(spacing).toBeGreaterThan(firstRow[0].width);
      for (const [index, center] of centers.slice(1).entries()) {
        expect(Math.abs(center - centers[index] - spacing)).toBeLessThanOrEqual(1);
      }
    });

    test('wrap uses gap 8', async ({ page }) => {
      const wrap = group(page, 'wrap', groupLabels.wrap);
      await expect(wrap.getByRole('radio')).toHaveCount(9);
      await expect(wrap.locator(':scope > :last-child')).toHaveAccessibleName(addLabel);
      const cells = await boxes(wrap);
      const [first, second] = cells;
      const nextRow = cells.find(cell => cell.y > first.y + 1)!;
      expect(second.x - first.x - first.width).toBeCloseTo(8, 0);
      expect(nextRow.y - first.y - first.height).toBeCloseTo(8, 0);
      expect(cells[9]).toMatchObject({ width: first.width, height: first.height });
    });

    test('selection ring and check', async ({ page }) => {
      const palette = group(page, 'palette');
      const checked = radios(page, 'palette').nth(1);
      await expect(checked).toHaveAttribute('aria-checked', 'true');
      await expect(checked.locator('svg')).toHaveCount(1);
      await ringUses(page, checked, 'text');
      const emoji = radios(page, 'emoji').first();
      await expect(emoji).toHaveAttribute('aria-checked', 'true');
      await expect(emoji).toHaveText(emojiOptions[0].text!);
      await expect(emoji.locator('svg')).toHaveCount(0);
      await expect(radios(page, 'emoji').nth(1).locator('svg')).toHaveCount(1);
      const before = await boxes(palette);
      await radios(page, 'palette').first().click();
      await expect(radios(page, 'palette').first()).toHaveAttribute('aria-checked', 'true');
      expect(await boxes(palette)).toEqual(before);
    });

    test('click selects and calls onValueChange', async ({ page }) => {
      const items = radios(page, 'palette');
      await items.nth(2).click();
      await expect(items.nth(1)).toHaveAttribute('aria-checked', 'false');
      await expect(items.nth(2)).toHaveAttribute('aria-checked', 'true');
      await log(page, 1, paletteOptions[2].value);
    });

    test('clicking selected does nothing', async ({ page }) => {
      const checked = radios(page, 'palette').nth(1);
      await checked.click();
      await expect(checked).toHaveAttribute('aria-checked', 'true');
      await log(page);
    });

    test('keyboard', async ({ page }) => {
      await radios(page, 'palette').nth(1).focus();
      await page.keyboard.press('Tab');
      const items = radios(page, 'wrap');
      await expect(items.nth(1)).toBeFocused();
      await page.keyboard.press('ArrowRight');
      const next = items.nth(2);
      await expect(next).toBeFocused();
      await expect(next).toHaveAttribute('aria-checked', 'true');
      await ringUses(page, next, 'focus-ring');
      await log(page, 1, wrapOptions[2].value);
      await page.keyboard.press('Tab');
      await expect(add(group(page, 'wrap'))).toBeFocused();
    });

    test('no match selects nothing', async ({ page }) => {
      const unmatched = group(page, 'no-match');
      await expect(unmatched.getByRole('radio', { checked: true })).toHaveCount(0);
      await expect(radios(page, 'no-match').first()).toBeDisabled();
      await add(group(page, 'emoji')).focus();
      await page.keyboard.press('Tab');
      const firstEnabled = radios(page, 'no-match').nth(1);
      await expect(firstEnabled).toBeFocused();
      await expect(firstEnabled).toHaveAttribute('aria-checked', 'false');
      await expect(firstEnabled.locator('svg')).toHaveCount(0);
      await ringUses(page, firstEnabled, 'focus-ring');
      const selectionColor = await roleColor(page, 'text');
      await expect.poll(() => firstEnabled.evaluate(element => getComputedStyle(element).boxShadow)).not.toContain(selectionColor);
      await log(page);
    });

    test('appended option stays before add', async ({ page }) => {
      const custom = group(page, 'custom');
      const update = page.getByTestId('custom-option');
      await expect(custom.getByRole('radio')).toHaveCount(2);
      await update.click();
      const selected = custom.getByRole('radio', { name: customOption.label, checked: true });
      const swatchFill = platform === 'native' ? selected.locator(':scope > div') : selected;
      await expect(swatchFill).toHaveCSS('background-color', 'rgb(34, 68, 102)');
      await expect(custom.locator(':scope > :nth-last-child(2)')).toHaveAccessibleName(customOption.label);
      await expect(custom.locator(':scope > :last-child')).toHaveAccessibleName(addLabel);
      await update.click();
      await expect(swatchFill).toHaveCSS('background-color', 'rgb(170, 51, 102)');
      await expect(custom.locator(':scope > :last-child')).toHaveAccessibleName(addLabel);
      await log(page);
    });

    test('ink', async ({ page }) => {
      const items = radios(page, 'ink');
      for (const [count, color] of ['rgb(255, 255, 255)', 'rgb(0, 0, 0)'].entries()) {
        const item = items.nth(count);
        if (count > 0) await item.click();
        await expect(item).toHaveAttribute('aria-checked', 'true');
        await expect(item).toHaveAccessibleName(inkOptions[count].label);
        await expect.poll(() => item.locator('svg').evaluate(svg => {
          const { stroke, color } = getComputedStyle(svg);
          return stroke.toLowerCase() === 'currentcolor' ? color : stroke;
        })).toBe(color);
      }
    });

    test('disabled group and options', async ({ page }) => {
      const disabled = group(page, 'disabled', groupLabels.disabled);
      const allDisabled = group(page, 'disabled', groupLabels.allDisabled);
      await expect(disabled).toHaveAttribute('aria-disabled', 'true');
      for (const item of [...await disabled.getByRole('radio').all(), add(disabled), ...await allDisabled.getByRole('radio').all()]) {
        await expect(item).toBeDisabled();
        const box = (await item.boundingBox())!;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      }
      await expect(disabled.getByRole('radio', { checked: true })).toHaveCount(0);
      await expect(allDisabled.getByRole('radio', { checked: true })).toHaveCount(0);
      await log(page);
      const enabledAdd = add(allDisabled);
      await expect(enabledAdd).toBeEnabled();
      await enabledAdd.click();
      await log(page, 0, null, 1);
    });

    test('long text stays inside', async ({ page }) => {
      const swatch = radios(page, 'long-text').first();
      const text = swatch.getByText(longTextOptions[0].text, { exact: true });
      await expect(text).toBeVisible();
      const cell = (await swatch.boundingBox())!;
      const content = (await text.boundingBox())!;
      expect(content.x).toBeGreaterThanOrEqual(cell.x);
      expect(content.y).toBeGreaterThanOrEqual(cell.y);
      expect(content.x + content.width).toBeLessThanOrEqual(cell.x + cell.width);
      expect(content.y + content.height).toBeLessThanOrEqual(cell.y + cell.height);
    });

    test('add exposes name and expanded', async ({ page }) => {
      const control = add(group(page, 'wrap'));
      await expect(control).toHaveAccessibleName(addLabel);
      await expect(control).toHaveAttribute('aria-expanded', 'false');
      await expect(control).toHaveAttribute('aria-controls', addPanelId);
      await control.click();
      await expect(control).toHaveAttribute('aria-expanded', 'true');
      await control.click();
      await expect(control).toHaveAttribute('aria-expanded', 'false');
      await log(page, 0, null, 2);
    });

    test('uncontrolled uses defaultValue and updates on selection', async ({ page }) => {
      const items = radios(page, 'uncontrolled');
      await expect(items.first()).toHaveAttribute('aria-checked', 'true');
      await items.nth(1).click();
      await expect(items.first()).toHaveAttribute('aria-checked', 'false');
      await expect(items.nth(1)).toHaveAttribute('aria-checked', 'true');
      await log(page, 1, paletteOptions[1].value);
    });
  });
}
