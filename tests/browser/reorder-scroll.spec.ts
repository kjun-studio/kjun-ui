import { expect, test, type Locator, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';

const item = (root: Locator, id: string) => root.locator('[data-name=' + id + ']');
const index = (root: Locator, id: string) => root.locator('[data-name]').evaluateAll((rows, id) => rows.findIndex(row => row.getAttribute('data-name') === id), id);
const grip = (root: Locator, id: string) => root.getByRole('button', { name: id + ' 순서 바꾸기', exact: true });
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

for (const platform of ['vue3', 'react', 'native']) {
  test.describe(platform + ' Reorder 스크롤', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 480, height: 600 });
      await openFixture(page, platform, '', 'blocks-long');
    });

    test('이동 버튼으로 옮긴 항목이 화면 안에 남는다', async ({ page }) => {
      const root = page.getByTestId('page'), down = root.getByRole('button', { name: 'i0 아래로 이동', exact: true });
      await down.focus();
      for (let step = 1; step <= 12; step++) {
        await page.keyboard.press('Enter');
        await expect.poll(() => index(root, 'i0')).toBe(step);
        await expect(item(root, 'i0')).toBeInViewport({ ratio: 1 });
      }
      const up = root.getByRole('button', { name: 'i0 위로 이동', exact: true });
      await up.focus();
      for (let step = 11; step >= 0; step--) {
        await page.keyboard.press('Enter');
        await expect.poll(() => index(root, 'i0')).toBe(step);
        await expect(item(root, 'i0')).toBeInViewport({ ratio: 1 });
      }
    });

    if (platform === 'native') return;

    test('잡은 항목을 방향키로 옮기고 취소해도 화면 안에 남는다', async ({ page }) => {
      const root = page.getByTestId('page'), handle = grip(root, 'i0');
      await handle.press('Enter');
      for (let step = 1; step <= 14; step++) {
        await page.keyboard.press('ArrowDown');
        await expect.poll(() => index(root, 'i0')).toBe(step);
        await expect(item(root, 'i0')).toBeInViewport({ ratio: 1 });
      }
      await expect(handle).toBeFocused();
      await page.keyboard.press('Escape');
      await expect.poll(() => index(root, 'i0')).toBe(0);
      await expect(item(root, 'i0')).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('moves')).toBeEmpty();
    });

    test('가장자리까지 끌고 기다리면 목록 끝까지 옮기고 더 스크롤하지 않는다', async ({ page }) => {
      const root = page.getByTestId('page'), handle = grip(root, 'i0');
      await handle.scrollIntoViewIfNeeded();
      const start = (await handle.boundingBox())!, x = start.x + 8;
      await page.mouse.move(x, start.y + 8);
      await page.mouse.down();
      await page.mouse.move(x, 590, { steps: 5 });
      await expect.poll(() => index(root, 'i0'), { timeout: 10000 }).toBe(23);
      await expect(item(root, 'i0')).toBeInViewport();
      // 목록 아래에 빈 영역이 남아 있어도 목록 끝에서 멈춘다.
      await expect.poll(async () => { const y = await scrollY(page); await page.waitForTimeout(100); return await scrollY(page) - y; }).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeGreaterThan(700);
      await page.mouse.up();
      await expect(page.getByTestId('moves')).toHaveText('i0:0>23');
    });

    test('안쪽 스크롤 영역에서 끌면 그 영역부터 스크롤한다', async ({ page }) => {
      const root = page.getByTestId('box'), before = await scrollY(page);
      const start = (await grip(root, 'i0').boundingBox())!, box = (await root.boundingBox())!, x = start.x + 8;
      await page.mouse.move(x, start.y + 8);
      await page.mouse.down();
      await page.mouse.move(x, box.y + box.height - 6, { steps: 4 });
      await expect.poll(() => index(root, 'i0'), { timeout: 10000 }).toBe(23);
      expect(await scrollY(page)).toBe(before);
      await page.mouse.move(x, box.y + 6, { steps: 4 });
      await expect.poll(() => index(root, 'i0'), { timeout: 10000 }).toBe(0);
      await page.mouse.up();
      await expect(page.getByTestId('moves')).toBeEmpty();
    });

    test('포인터를 멈추고 휠로 스크롤해도 순서가 바뀌고, 누르기만 하면 스크롤하지 않는다', async ({ page }) => {
      const root = page.getByTestId('page');
      await page.evaluate(() => { const row = document.querySelector('[data-testid=page] [data-name=i5]')!; scrollBy(0, row.getBoundingClientRect().bottom - innerHeight + 4); });
      const low = (await grip(root, 'i5').boundingBox())!, held = await scrollY(page);
      await page.mouse.move(low.x + 8, low.y + 8);
      await page.mouse.down();
      await page.mouse.move(low.x + 9, low.y + 9);
      await page.waitForTimeout(300);
      expect(await scrollY(page)).toBe(held);
      await page.mouse.up();
      await page.evaluate(() => { const row = document.querySelector('[data-testid=page] [data-name=i0]')!; scrollBy(0, row.getBoundingClientRect().top - 200); });
      const start = (await grip(root, 'i0').boundingBox())!;
      await page.mouse.move(start.x + 8, start.y + 8);
      await page.mouse.down();
      await page.mouse.wheel(0, 224);
      await expect.poll(() => index(root, 'i0')).toBeGreaterThanOrEqual(3);
      await page.mouse.up();
      await expect(page.getByTestId('moves')).toHaveText(/^i0:0>[34]$/);
    });
  });
}
