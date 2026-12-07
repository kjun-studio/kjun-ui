import { test, expect, type Locator, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';
import { toasts } from './toast-locators';

const box = async (locator: Locator) => (await locator.boundingBox())!;
// Functions cannot cross into the page, so an action is given by its label and built there.
const show = (page: Page, kind: string, message: string, { action, ...options }: { action?: string } & Record<string, unknown>) =>
  page.evaluate(([kind, message, options, action]) => (window as any).feedback.toast[kind as string](message,
    { ...(options as object), ...(action ? { action: { label: action, onClick() {} } } : {}) }), [kind, message, options, action] as const);
const open = async (page: Page, platform: string, width: number, height = 640) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width, height });
  await openFixture(page, platform, '', 'toast-stack');
  await expect(toasts(page).first()).toBeVisible();
  await page.evaluate(() => (window as any).feedback.toast.clearAll());
  await expect(toasts(page)).toHaveCount(0);
};

for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: toast icon names or hides the status icon; the action dims on hover and press`, async ({ page }) => {
    await open(page, platform, 1000);
    await show(page, 'success', '기본 아이콘', { duration: 0 });
    const plain = toasts(page).first();
    const status = await plain.locator('svg').first().evaluate(el => el.innerHTML);
    await page.evaluate(() => (window as any).feedback.toast.clearAll());
    await show(page, 'success', '링크를 복사했습니다', { icon: 'copy', duration: 60000, closable: false });
    const named = toasts(page).first();
    await expect(named).toBeVisible();
    expect(await named.locator('svg').first().evaluate(el => el.innerHTML)).not.toBe(status);
    // No icon (and no close button: a timed toast with closable false): the message starts after the 1px border and the 16px start padding.
    await show(page, 'info', '휴지통으로 옮겼습니다', { icon: false, duration: 60000, closable: false, action: '실행 취소' });
    const bare = toasts(page).filter({ hasText: '휴지통으로' });
    await expect(bare.locator('svg')).toHaveCount(0);
    expect((await box(bare.getByText('휴지통으로 옮겼습니다', { exact: true }))).x - (await box(bare)).x).toBeCloseTo(17, 0);
    // The action reads in the text colour, and in the secondary text colour under the pointer and while pressed.
    const action = bare.getByRole('button', { name: '실행 취소', exact: true });
    const label = platform === 'native' ? action.getByText('실행 취소', { exact: true }) : action;
    const rest = await label.evaluate(el => getComputedStyle(el).color);
    await action.hover();
    await expect.poll(() => label.evaluate(el => getComputedStyle(el).color)).not.toBe(rest);
    const hovered = await label.evaluate(el => getComputedStyle(el).color);
    await page.mouse.down();
    await expect.poll(() => label.evaluate(el => getComputedStyle(el).color)).toBe(hovered);
    await page.mouse.move(0, 0);
    await page.mouse.up();
  });

  test(`${platform}: on a wide screen cards hug their content or share the widest width, and a capsule keeps 44px`, async ({ page }) => {
    await open(page, platform, 1000);
    await show(page, 'success', '저장했습니다', { duration: 0 });
    const single = await box(toasts(page).first());
    // One short card hugs its content at the card's minimum width instead of filling the 400px maximum.
    expect(single.width).toBeCloseTo(280, 0);
    await show(page, 'error', '네트워크 연결을 확인한 뒤 다시 시도하세요.', { title: '파일을 올리지 못했습니다' });
    await show(page, 'success', '링크를 복사했습니다', { compact: true, duration: 0 });
    await expect(toasts(page)).toHaveCount(3);
    const widths = async () => [await box(toasts(page).filter({ hasText: '저장했습니다' })), await box(toasts(page).filter({ hasText: '파일을 올리지' }))];
    // Two cards share the wider one's width (between 280 and 400) and the end edge.
    await expect.poll(async () => { const [a, b] = await widths(); return Math.round(Math.abs(a.width - b.width)); }).toBeLessThanOrEqual(1);
    const [short, long] = await widths();
    expect(long.width).toBeGreaterThan(280);
    expect(long.width).toBeLessThan(400);
    expect(Math.abs(short.x + short.width - (long.x + long.width))).toBeLessThanOrEqual(1);
    // A capsule with its close button stays at the capsule height; the button reaches further than it draws.
    expect((await box(toasts(page).filter({ hasText: '링크를 복사' }))).height).toBeCloseTo(44, 0);
  });

  test(`${platform}: an expanded stack taller than the screen scrolls, and Escape folds it onto its toggle`, async ({ page }) => {
    await open(page, platform, 390, 420);
    for (let i = 1; i <= 6; i++) await show(page, 'info', `알림 ${i}`, { title: `제목 ${i}`, duration: 0 });
    const more = page.getByRole('button', { name: /알림 모두 보기/ });
    await more.click();
    await expect(toasts(page)).toHaveCount(6);
    const region = page.getByRole('region', { name: '알림', exact: true });
    // The stack keeps inside the screen and scrolls its cards.
    await expect.poll(() => region.evaluate(el => el.scrollHeight > el.clientHeight + 1)).toBe(true);
    expect((await box(region)).y + (await box(region)).height).toBeLessThanOrEqual(420 + 1);
    await toasts(page).first().getByRole('button', { name: '알림 닫기', exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(toasts(page)).toHaveCount(1);
    await expect(page.getByRole('button', { name: /알림 모두 보기/ })).toBeFocused();
  });
}

for (const platform of ['react', 'vue3']) {
  test(`${platform}: on a touch screen the toast action presses a minimum-target area around its text`, async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 1000, height: 640 } });
    const page = await context.newPage();
    await open(page, platform, 1000);
    expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);
    await show(page, 'info', '파일을 올렸습니다', { title: '업로드', duration: 0, action: '보기' });
    const action = toasts(page).first().getByRole('button', { name: '보기', exact: true });
    const area = await action.evaluate(el => {
      const after = getComputedStyle(el, '::after'), rect = el.getBoundingClientRect();
      return { width: rect.width - 2 * parseFloat(after.left), height: rect.height - 2 * parseFloat(after.top), drawn: rect.height };
    });
    expect(area.drawn).toBeLessThan(44);
    expect(area.height).toBeCloseTo(44, 0);
    expect(area.width).toBeGreaterThanOrEqual(44 - 0.5);
    await context.close();
  });
}
