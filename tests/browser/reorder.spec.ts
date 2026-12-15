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

    test('짧은 항목과 긴 항목 모두 첫 줄에 이동 버튼을 맞춘다', async ({ page }) => {
      const main = page.getByTestId('main');
      const band = (await main.locator('[data-name=A]').boundingBox())!.height;
      for (const id of ['A', 'B']) {
        const row = (await main.locator('[data-name=' + id + ']').boundingBox())!;
        const move = (await button(main, id + ' 아래로 이동').boundingBox())!;
        expect(move.y + move.height / 2 - row.y).toBeCloseTo(band / 2, 1);
      }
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

    test('요청이 거절된 뒤 다른 항목이 추가돼도 저장하지 않는다', async ({ page }) => {
      const root = page.getByTestId('deferred');
      await button(root, 'D 아래로 이동').click();
      await button(root, 'Prepend').click();
      await expect.poll(() => sequence(root)).toBe('XDEF');
      await button(root, 'Apply').click();
      await expect.poll(() => sequence(root)).toBe('EDF');
      await expect(page.getByTestId('moves')).toBeEmpty();
      await expect(root.getByRole('status')).toBeEmpty();
    });

    test('이동 반영을 기다리는 동안 편집을 시작한 입력란에 포커스가 남는다', async ({ page }) => {
      const root = page.getByTestId('deferred'), field = root.getByLabel('edit-F');
      await button(root, 'D 아래로 이동').click();
      await field.fill('작성 중');
      await button(root, 'Apply').evaluate(el => (el as HTMLElement).click());
      await expect(page.getByTestId('moves')).toHaveText('EDF');
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('작성 중');
    });

    test('고정한 항목은 편집할 수 있고 양옆에서 넘어가지 못한다', async ({ page }) => {
      const root = page.getByTestId('fixed'), menu = page.getByTestId('menu');
      await expect(root.getByText('고정', { exact: true })).toBeVisible();
      await expect(root.getByRole('button', { name: /^N / })).toHaveCount(0);
      await expect(button(root, 'M 아래로 이동')).toBeDisabled();
      await expect(button(root, 'O 위로 이동')).toBeDisabled();
      await root.getByLabel('edit-N').fill('수정');
      await button(root, 'L 아래로 이동').click();
      await expect.poll(() => sequence(root)).toBe('MLNO');
      await expect(page.getByTestId('moves')).toHaveText('MLNO');
      await expect(root.getByRole('status')).toContainText('2번째');
      await expect(root.getByLabel('edit-N')).toHaveValue('수정');
      if (platform === 'native') {
        await expect(menu.getByRole('button', { name: /순서 바꾸기/ })).toHaveCount(0);
        await button(menu, 'L 위로 이동').click();
        await expect(page.getByTestId('moves')).toHaveText('MLNO|LMNO');
      } else {
        await expect(button(root, 'L 위로 이동')).toBeFocused();
        const mark = menu.locator('.kjun-reorder-fixed');
        await expect(mark).toHaveCSS('flex-direction', 'column');
        const grip = button(menu, 'L 순서 바꾸기');
        expect((await mark.boundingBox())!.width).toBe((await grip.boundingBox())!.width);
        const card = async (id: string) => (await menu.locator('[data-name=' + id + ']').boundingBox())!;
        expect((await card('L')).width).toBe((await card('N')).width);
        const disabled = button(menu, 'O 순서 바꾸기');
        await expect(disabled).toBeDisabled();
        await expect(disabled).toHaveCSS('cursor', 'not-allowed');
        await expect(disabled).not.toHaveCSS('touch-action', 'none');
      }
    });

    if (platform !== 'native') {
      test('잡은 도중 외부에서 추가·삭제한 항목은 놓기나 취소로 바뀌지 않는다', async ({ page }) => {
        const main = page.getByTestId('main'), grip = button(main, 'A 순서 바꾸기');
        const external = (name: string) => button(page.locator('body'), name).evaluate(el => (el as HTMLElement).click());
        await grip.press('Enter');
        await external('Insert');
        await expect(grip).toHaveAttribute('aria-pressed', 'false');
        await grip.press('Escape');
        await expect.poll(() => sequence(main)).toBe('XABC');
        await grip.press('Space');
        await external('Remove A');
        await expect(grip).toHaveCount(0);
        await external('Restore A');
        await expect(grip).toHaveAttribute('aria-pressed', 'false');
        await grip.press('ArrowUp');
        await expect.poll(() => sequence(main)).toBe('BCA');
        await expect(page.getByTestId('moves')).toBeEmpty();
      });

      test('드래그 중 외부 변경이 들어오면 추가 이동 없이 손잡이를 놓는다', async ({ page }) => {
        const root = page.getByTestId('main'), grip = button(root, 'A 순서 바꾸기');
        await grip.hover();
        await page.mouse.down();
        await expect(grip).toHaveAttribute('aria-pressed', 'true');
        await page.getByRole('button', { name: 'Insert' }).evaluate(el => (el as HTMLElement).click());
        await expect(grip).toHaveAttribute('aria-pressed', 'false');
        await page.mouse.move(120, 560, { steps: 3 });
        await page.mouse.up();
        await expect.poll(() => sequence(root)).toBe('XABC');
        await expect(page.getByTestId('moves')).toBeEmpty();
      });

      test('짧게 눌러 메뉴에서 한 칸 옮기고 손잡이로 돌아온다', async ({ page }) => {
        const root = page.getByTestId('menu'), grip = button(root, 'L 순서 바꾸기');
        await expect(grip).toHaveCSS('touch-action', 'none');
        await grip.click();
        const up = page.getByRole('menuitem', { name: '위로 이동' }), down = page.getByRole('menuitem', { name: '아래로 이동' });
        await expect(up).toBeDisabled();
        await down.click();
        await expect.poll(() => sequence(root)).toBe('MLNO');
        await expect(page.getByTestId('moves')).toHaveText('MLNO');
        await expect(grip).toBeFocused();
        await grip.click();
        await expect(down).toBeDisabled();
        await page.keyboard.press('Escape');
        await expect(grip).toBeFocused();
        await expect(page.getByTestId('moves')).toHaveText('MLNO');
        await page.getByText('Lock', { exact: true }).click();
        await expect(grip).toBeDisabled();
        await expect(grip).not.toHaveCSS('touch-action', 'none');
      });

      test.describe('터치', () => {
        test.use({ hasTouch: true });
        test('손잡이를 탭해 한 칸 옮기고 저장은 한 번만 한다', async ({ page }) => {
          const root = page.getByTestId('menu');
          await button(root, 'L 순서 바꾸기').tap();
          await page.getByRole('menuitem', { name: '아래로 이동' }).tap();
          await expect.poll(() => sequence(root)).toBe('MLNO');
          await expect(page.getByTestId('moves')).toHaveText('MLNO');
          await expect(page.getByRole('menu')).toHaveCount(0);
        });
      });

      test('메뉴 손잡이의 키보드와 드래그는 고정 위치 앞에서 멈춘다', async ({ page }) => {
        const root = page.getByTestId('menu'), grip = button(root, 'L 순서 바꾸기');
        await grip.press('Enter');
        const held = root.locator('[data-reordering]');
        await expect(held).not.toHaveCSS('border-radius', '0px');
        await expect(grip).toHaveCSS('background-color', await held.evaluate(el => getComputedStyle(el).backgroundColor));
        await grip.press('ArrowDown');
        await grip.press('ArrowDown');
        await expect.poll(() => sequence(root)).toBe('MLNO');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await grip.press('Escape');
        await expect.poll(() => sequence(root)).toBe('LMNO');
        await root.scrollIntoViewIfNeeded();
        const start = (await grip.boundingBox())!, end = (await root.locator('[data-name=O]').boundingBox())!;
        await page.mouse.move(start.x + 8, start.y + 8);
        await page.mouse.down();
        await page.mouse.move(start.x + 8, end.y + end.height, { steps: 8 });
        await page.mouse.up();
        await expect(page.getByTestId('moves')).toHaveText('MLNO');
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(grip).toHaveAttribute('aria-pressed', 'false');
      });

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
