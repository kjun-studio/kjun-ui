import { expect, test, type Locator, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';

test.use({ viewport: { width: 375, height: 720 } });
const platforms = ['react', 'vue3', 'native'] as const;

async function drag(page: Page, from: Locator, dy: number, pause = 0) {
  const box = (await from.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + dy, { steps: 12 });
  if (pause) await page.waitForTimeout(pause);
  await page.mouse.up();
}
// A slow touch drag on the body, sent as real touch events.
async function touchDrag(page: Page, from: Locator, dy: number) {
  const cdp = await page.context().newCDPSession(page);
  const box = (await from.boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + Math.min(box.height / 2, 60);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 1; step <= 16; step++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + dy * step / 16 }] });
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(150);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}
// Native Web's modal root is a dialog too; the sheet panel is the one with the name.
const open = async (page: Page, name = '필터') => {
  await page.getByRole('button', { name: '열기' }).click();
  const dialog = page.getByRole('dialog', { name });
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(400);
  return dialog;
};
const height = async (dialog: Locator) => (await dialog.boundingBox())!.height;

for (const platform of platforms) {
  test(`${platform}: header actions sit before the close button and the footer buttons share a phone row`, async ({ page }) => {
    await openFixture(page, platform, '?closable', 'sheet-handle');
    const dialog = await open(page);
    await expect(dialog).toHaveAttribute('aria-describedby', 'drawer-desc');
    const reset = (await dialog.getByRole('button', { name: '초기화' }).boundingBox())!;
    // The handle is named 닫기 too; the close button is the last one in the title row.
    const close = (await dialog.getByRole('button', { name: '닫기' }).last().boundingBox())!;
    expect(Math.abs(reset.y + reset.height / 2 - (close.y + close.height / 2))).toBeLessThan(1);
    expect(close.x - (reset.x + reset.width)).toBeCloseTo(4, 0);
    await dialog.getByRole('button', { name: '초기화' }).click();
    await expect(page.getByTestId('resets')).toHaveText('1');
    const cancel = (await dialog.getByRole('button', { name: '취소' }).boundingBox())!;
    const apply = (await dialog.getByRole('button', { name: '적용' }).boundingBox())!;
    expect(Math.abs(cancel.y - apply.y)).toBeLessThan(1);
    expect(Math.abs(cancel.width - apply.width)).toBeLessThan(2);
    expect(apply.x - (cancel.x + cancel.width)).toBeCloseTo(12, 0);
  });

  test(`${platform}: no close button by default; the handle closes a single-height sheet`, async ({ page }) => {
    await openFixture(page, platform, '', 'sheet-handle');
    const dialog = await open(page);
    await expect(dialog.getByRole('button', { name: '닫기' })).toHaveCount(1);
    await dialog.getByRole('button', { name: '닫기' }).click();
    await expect(page.getByTestId('state')).toHaveText('closed');
  });

  test(`${platform}: a short slow drag springs back, a long drag closes`, async ({ page }) => {
    await openFixture(page, platform, '', 'sheet-handle');
    const dialog = await open(page);
    const title = dialog.getByText('필터', { exact: true });
    const rest = (await title.boundingBox())!.y;
    await drag(page, title, 30, 250);
    await page.waitForTimeout(500);
    await expect(page.getByTestId('state')).toHaveText('open');
    expect(Math.abs((await title.boundingBox())!.y - rest)).toBeLessThan(1);
    await drag(page, title, 140);
    await expect(page.getByTestId('state')).toHaveText('closed');
    await expect(page.getByRole('dialog', { name: '필터' })).toHaveCount(0);
  });

  test(`${platform}: detents: the handle steps up, a drag settles on the nearest`, async ({ page }) => {
    await openFixture(page, platform, '?steps', 'sheet-handle');
    const dialog = await open(page);
    // half: half the window. full: the window less the 48px top gap.
    expect(Math.abs(await height(dialog) - 360)).toBeLessThan(2);
    await dialog.getByRole('button', { name: '크기 변경' }).click();
    await expect(page.getByTestId('detent')).toHaveText('full');
    await page.waitForTimeout(450);
    expect(Math.abs(await height(dialog) - 672)).toBeLessThan(2);
    await drag(page, dialog.getByText('필터', { exact: true }), 220, 250);
    await expect(page.getByTestId('detent')).toHaveText('half');
    await page.waitForTimeout(450);
    expect(Math.abs(await height(dialog) - 360)).toBeLessThan(2);
    await expect(page.getByTestId('state')).toHaveText('open');
  });

  test(`${platform}: a touch on the body grows the sheet, and from the top of the scroll pulls it down`, async ({ page }) => {
    await openFixture(page, platform, '?steps', 'sheet-handle');
    const dialog = await open(page);
    const body = dialog.getByText('항목 3', { exact: true });
    await touchDrag(page, body, -200);
    await expect(page.getByTestId('detent')).toHaveText('full');
    await page.waitForTimeout(450);
    await touchDrag(page, body, 420);
    await expect(page.getByTestId('state')).toHaveText('closed');
  });

  test(`${platform}: detent moves the sheet where the app asks without reporting it back`, async ({ page }) => {
    await openFixture(page, platform, '?control', 'sheet-handle');
    const dialog = await open(page);
    expect(Math.abs(await height(dialog) - 360)).toBeLessThan(2);
    await dialog.getByRole('button', { name: '전체로' }).click();
    await page.waitForTimeout(450);
    expect(Math.abs(await height(dialog) - 672)).toBeLessThan(2);
    await expect(page.getByTestId('detent')).toHaveText('');
  });

  test(`${platform}: below dimFrom the screen behind stays usable; from it the sheet dims and an outside press closes`, async ({ page }) => {
    await openFixture(page, platform, '?dim', 'sheet-handle');
    const dialog = await open(page);
    expect(await height(dialog)).toBeLessThan(340);
    await page.getByRole('button', { name: '배경' }).click();
    await expect(page.getByTestId('taps')).toHaveText('1');
    await expect(page.getByTestId('state')).toHaveText('open');
    await dialog.getByRole('button', { name: '크기 변경' }).click();
    await expect(page.getByTestId('detent')).toHaveText('half');
    await page.waitForTimeout(450);
    // Dimmed: the backdrop takes the press, so the button behind is not reached and the sheet closes.
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await page.mouse.click(40, 210);
    await expect(page.getByTestId('state')).toHaveText('closed');
    await expect(page.getByTestId('taps')).toHaveText('1');
    // Reopening starts undimmed again at auto without carrying over the previous half detent.
    const reopened = await open(page);
    expect(await height(reopened)).toBeLessThan(340);
    await expect(reopened).not.toHaveAttribute('aria-modal', 'true');
    await page.getByRole('button', { name: '배경' }).click();
    await expect(page.getByTestId('taps')).toHaveText('2');
  });

  test(`${platform}: description sits 4px below the title, links aria-describedby, and aligns actions with the title line`, async ({ page }) => {
    await openFixture(page, platform, '?desc&closable', 'sheet-handle');
    const dialog = await open(page);
    await expect(dialog).toHaveAccessibleDescription('적용할 조건을 고르세요.');
    const titleBox = (await dialog.getByText('필터', { exact: true }).boundingBox())!;
    const descBox = (await dialog.getByText('적용할 조건을 고르세요.', { exact: true }).boundingBox())!;
    const closeBox = (await dialog.getByRole('button', { name: '닫기' }).last().boundingBox())!;
    expect(descBox.y - (titleBox.y + titleBox.height)).toBeCloseTo(4, 0);
    // Close button stays vertically centered on the title line rather than dropping to the middle of title + description.
    expect(Math.abs((closeBox.y + closeBox.height / 2) - (titleBox.y + titleBox.height / 2))).toBeLessThan(2);
  });

  test(`${platform}: without closable, headerActions stay inside the content right inset`, async ({ page }) => {
    await openFixture(page, platform, '', 'sheet-handle');
    const dialog = await open(page);
    const panelBox = (await dialog.boundingBox())!;
    const resetBox = (await dialog.getByRole('button', { name: '초기화' }).boundingBox())!;
    expect((panelBox.x + panelBox.width) - (resetBox.x + resetBox.width)).toBeCloseTo(20, 0);
  });

  test(`${platform}: a drag the app refuses to close returns the sheet to rest`, async ({ page }) => {
    await openFixture(page, platform, '?veto', 'sheet-handle');
    const dialog = await open(page);
    const title = dialog.getByText('필터', { exact: true });
    const rest = (await title.boundingBox())!.y;
    await drag(page, title, 160);
    await page.waitForTimeout(600);
    await expect(page.getByTestId('state')).toHaveText('open');
    expect(Math.abs((await title.boundingBox())!.y - rest)).toBeLessThan(1);
  });
}

for (const platform of ['react', 'vue3'] as const) {
  test(`${platform}: the sheet is named by its title or header and returns focus where asked`, async ({ page }) => {
    await openFixture(page, platform, '', 'sheet-handle');
    let dialog = await open(page);
    await expect(dialog).toHaveAccessibleName('필터');
    await expect(dialog.locator('.kjun-sheet-handle')).toHaveAttribute('aria-label', '닫기');
    await dialog.getByRole('button', { name: '닫기' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('#after-close')).toBeFocused();
    await openFixture(page, platform, '?custom&closable', 'sheet-handle');
    dialog = await open(page, '맞춤 제목');
    // The close button keeps its 32px square next to the header actions.
    const close = (await dialog.locator('.kjun-sheet-close').boundingBox())!;
    expect([Math.round(close.width), Math.round(close.height)]).toEqual([32, 32]);
  });

  test(`${platform}: the resize handle tells the current height`, async ({ page }) => {
    await openFixture(page, platform, '?steps', 'sheet-handle');
    const dialog = await open(page);
    const handle = dialog.getByRole('button', { name: '크기 변경' });
    await expect(handle).toHaveAccessibleDescription('현재 높이: 절반');
    await handle.click();
    await expect(handle).toHaveAccessibleDescription('현재 높이: 전체');
  });

  test(`${platform}: a scroller inside the body keeps its own drags`, async ({ page }) => {
    await openFixture(page, platform, '?steps', 'sheet-handle');
    const dialog = await open(page);
    const body = dialog.locator('.kjun-sheet-body');
    await expect(body).not.toHaveAttribute('data-fade-start', '');
    await expect(body).toHaveAttribute('data-fade-end', '');
    await body.evaluate(el => { el.scrollTop = 120; });
    await expect(body).toHaveAttribute('data-fade-start', '');
    await expect(body).toHaveAttribute('data-fade-end', '');
    // Scrolled off its top, a downward drag scrolls the body back instead of moving the sheet.
    await touchDrag(page, dialog.getByText('항목 6', { exact: true }), 80);
    await expect(page.getByTestId('state')).toHaveText('open');
  });
}

test('native: the resize handle describes the current height', async ({ page }) => {
  await openFixture(page, 'native', '?steps', 'sheet-handle');
  const dialog = await open(page);
  const handle = dialog.getByRole('button', { name: '크기 변경' });
  await expect(handle).toHaveAccessibleDescription('현재 높이: 절반');
  await handle.click();
  await expect(handle).toHaveAccessibleDescription('현재 높이: 전체');
});
