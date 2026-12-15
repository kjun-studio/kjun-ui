import { expect, test, type Locator } from '@playwright/test';
import { openFixture } from './packed-fixture';

const sequence = (root: Locator) => root.locator('[data-name]').evaluateAll(rows => rows.map(row => row.getAttribute('data-name')).join(''));
const button = (root: Locator, name: string) => root.getByRole('button', { name, exact: true });

for (const platform of ['vue3', 'react', 'native']) {
  test.describe(platform + ' Reorder', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 480, height: 1200 });
      await openFixture(page, platform, '', 'blocks');
    });

    test('only confirmed moves finish, input state follows the ID, and boundary controls stay off', async ({ page }) => {
      const main = page.getByTestId('main'), field = main.getByLabel('edit-A');
      await expect(button(main, 'A 위로 이동')).toBeDisabled();
      await expect(button(main, 'C 아래로 이동')).toBeDisabled();
      await field.fill('draft');
      await button(main, 'A 아래로 이동').click();
      await expect.poll(() => sequence(main)).toBe('BAC');
      await expect(field).toHaveValue('draft');
      await expect(page.getByTestId('moves')).toHaveText('A01BAC');
      await expect(main.getByRole('status')).toContainText('2번째');
      await page.getByText('Lock', { exact: true }).click();
      await expect(button(main, 'A 아래로 이동')).toBeDisabled();
      await expect(main.getByText('Saving')).toBeVisible();
      await expect(button(page.getByTestId('extra-0'), '1 아래로 이동').first()).toBeDisabled();
      await button(page.getByTestId('extra-1'), 'D 아래로 이동').click();
      await expect.poll(() => sequence(page.getByTestId('extra-1'))).toBe('DE');
      await expect(page.getByTestId('extra-1').getByRole('status')).toBeEmpty();
      await expect(page.getByTestId('moves')).toHaveText('A01BAC');
      await expect(page.getByTestId('extra-2').getByRole('button')).toHaveCount(0);
      await expect(button(page.getByTestId('extra-3'), 'Z 위로 이동')).toBeDisabled();
      if (platform === 'native') await expect(main.getByRole('button', { name: /순서 바꾸기/ })).toHaveCount(0);
    });

    test('a header control and its nested list can use the same ID independently', async ({ page }) => {
      const inner = page.getByTestId('inner'), main = page.getByTestId('main');
      await button(inner, 'A 아래로 이동').click();
      await expect.poll(() => sequence(inner)).toBe('YA');
      await expect.poll(() => sequence(main)).toBe('ABC');
      await button(page.getByTestId('nested'), 'B 위로 이동').click();
      await expect.poll(() => sequence(main)).toBe('BAC');
      await expect.poll(() => sequence(inner)).toBe('YA');
    });

    if (platform !== 'native') {
      test('a keyboard grab cancels without saving, then finishes once on drop', async ({ page }) => {
        const main = page.getByTestId('main'), grip = button(main, 'A 순서 바꾸기');
        await grip.press('Space');
        await grip.press('ArrowDown');
        await expect.poll(() => sequence(main)).toBe('BAC');
        await expect(grip).toBeFocused();
        await grip.press('Escape');
        await expect.poll(() => sequence(main)).toBe('ABC');
        await expect(page.getByTestId('moves')).toBeEmpty();
        await grip.press('Enter');
        await grip.press('ArrowDown');
        await expect.poll(() => sequence(main)).toBe('BAC');
        await grip.press('ArrowDown');
        await expect.poll(() => sequence(main)).toBe('BCA');
        await grip.press('Enter');
        await expect(page.getByTestId('moves')).toHaveText('A02BCA');
      });

      test('dragging crosses the middle of the whole card, not just its handle', async ({ page }) => {
        const main = page.getByTestId('main');
        const grip = (await button(main, 'A 순서 바꾸기').boundingBox())!;
        const card = (await main.locator('[data-name=B]').boundingBox())!;
        const x = grip.x + grip.width / 2, mid = card.y + card.height / 2;
        await page.mouse.move(x, grip.y + grip.height / 2);
        await page.mouse.down();
        await page.mouse.move(x, mid - 10);
        await expect.poll(() => sequence(main)).toBe('ABC');
        await page.mouse.move(x, mid + 10);
        await expect.poll(() => sequence(main)).toBe('BAC');
        await expect(page.getByTestId('moves')).toBeEmpty();
        await page.mouse.up();
        await expect(page.getByTestId('moves')).toHaveText('A01BAC');
      });
    }
  });
}
