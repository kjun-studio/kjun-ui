import { expect, test, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';
const ids = ['text', 'prefix', 'suffix', 'both', 'icon', 'suffix-icon'];
const configure = async (page: Page, next: object) => {
  await page.evaluate(next => (window as any).configureButton(next), next);
  await expect.poll(async () => JSON.parse((await page.getByTestId('config').textContent())!)).toMatchObject(next);
};
const button = (page: Page, id = 'text') => page.getByTestId(id).getByRole('button').first();
const boxes = (page: Page) => page.locator('[data-testid] button, [data-testid] [role="button"]').evaluateAll(nodes => nodes.map(n => {
  const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height };
}));
// Disabled and busy repaint through the background transition, so read the paint once it stops changing.
const settledPaint = async (page: Page) => {
  let previous = '';
  await expect.poll(async () => {
    const current = await button(page).evaluate(el => getComputedStyle(el).backgroundColor);
    const settled = current === previous;
    previous = current;
    return settled;
  }, { intervals: [250] }).toBe(true);
  return previous;
};
const ink = (page: Page) => button(page).evaluate(el => getComputedStyle(el.querySelector('span, [dir="auto"]') || el).color);
// A loading button refuses presses but stays focusable. Web reads it as aria-disabled; React Native Web's Pressable
// writes its own aria-disabled from `disabled`, so there only aria-busy shows it (devices get accessibilityState).
const refusing = (page: Page, platform: string, id = 'text') => platform === 'native'
  ? expect(button(page, id)).toHaveAttribute('aria-busy', 'true') : expect(button(page, id)).toBeDisabled();
for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: button geometry and neighboring actions stay stable through loading`, async ({ page }) => {
    await openFixture(page, platform, '', 'button-design');
    for (const [size, height, font, radius] of [['xs', 24, 12, 8], ['sm', 32, 14, 10], ['md', 40, 14, 12], ['lg', 48, 16, 14], ['xl', 56, 16, 16]] as const) {
      await configure(page, { size });
      await expect(button(page)).toHaveCSS('height', `${height}px`);
      for (const id of ids) {
        await expect(button(page, id)).toHaveCSS('border-radius', `${radius}px`);
        const content = button(page, id).locator('span, [dir="auto"]').first();
        if (!id.includes('icon')) await expect(content).toHaveCSS('font-size', `${font}px`);
        else expect((await button(page, id).boundingBox())!.width).toBe(height);
      }
      const before = await boxes(page);
      await configure(page, { loading: true });
      await expect(button(page)).toHaveAttribute('aria-busy', 'true');
      for (const id of ids) {
        await refusing(page, platform, id);
        await expect(button(page, id)).toHaveAccessibleName(id === 'text' ? '변경 사항 저장' : id === 'prefix' || id === 'icon' ? '항목 추가' : id === 'suffix' ? 'Save changes' : id === 'both' ? '추가하고 이동' : '다음');
      }
      expect(await boxes(page)).toEqual(before);
      await configure(page, { loading: false });
      await expect(button(page)).toBeEnabled();
      expect(await boxes(page)).toEqual(before);
    }
    await page.setViewportSize({ width: 375, height: 750 });
    await configure(page, { size: 'lg', block: true });
    await expect(button(page)).toHaveCSS('width', '300px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`${platform}: all button variants suppress hover and press while disabled or busy`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, platform, '', 'button-design');
    for (const variant of ['primary', 'secondary', 'ghost', 'danger', 'danger-ghost', 'success', 'warning', 'text']) {
      await configure(page, { variant, disabled: false, loading: false });
      await expect(button(page)).toBeEnabled();
      await page.mouse.move(0, 0);
      await expect(button(page)).toHaveCSS('box-shadow', 'none');
      if (variant === 'danger-ghost') {
        await expect(button(page)).toHaveCSS('border-top-width', '0px');
        await expect.poll(() => ink(page)).toBe('rgb(207, 63, 102)');
      }
      for (const state of [{ disabled: true, loading: false }, { disabled: false, loading: true }]) {
        await configure(page, state);
        await (state.loading ? refusing(page, platform) : expect(button(page)).toBeDisabled());
        const bg = await settledPaint(page);
        await button(page).hover({ force: true });
        await page.mouse.down();
        await expect(button(page)).toHaveCSS('background-color', bg);
        await expect(button(page)).toHaveCSS('transform', platform === 'native' ? 'matrix(1, 0, 0, 1, 0, 0)' : 'none');
        await page.mouse.up();
        await expect(page.getByTestId('events')).toHaveText('0');
      }
    }
  });

  test(`${platform}: secondary and status variants use their own press roles and one neutral disabled paint`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, platform, '', 'button-design');
    const paint = (color: string) => expect(button(page)).toHaveCSS('background-color', color);
    for (const [variant, rest, hover, active] of [
      ['secondary', 'rgb(216, 224, 232)', 'rgb(200, 208, 216)', 'rgb(184, 192, 200)'],
      ['danger', 'rgb(207, 63, 102)', 'rgb(175, 31, 70)', 'rgb(143, 15, 54)'],
    ]) {
      await configure(page, { variant, disabled: false, loading: false });
      await page.mouse.move(0, 0);
      await paint(rest);
      await button(page).hover();
      await paint(hover);
      await page.mouse.down();
      await paint(active);
      await page.mouse.up();
      await page.mouse.move(0, 0);
    }
    // A disabled link stays a bare line of text: no neutral fill behind it. Bare ghost actions also take the disabled
    // opacity, so they sit clearly apart from an enabled ghost.
    for (const variant of ['primary', 'secondary', 'danger', 'success', 'warning', 'ghost', 'danger-ghost', 'link', 'text']) {
      await configure(page, { variant, disabled: true, loading: false });
      await expect(button(page)).toHaveCSS('opacity', variant.includes('ghost') || variant === 'text' ? '0.5' : '1');
      await paint(variant.includes('ghost') || variant === 'link' || variant === 'text' ? 'rgba(0, 0, 0, 0)' : 'rgb(216, 224, 232)');
      await expect.poll(() => ink(page)).toBe('rgb(136, 153, 170)');
    }
  });

  test(`${platform}: text is a bare neutral action that underlines on hover`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, platform, '', 'button-design');
    await configure(page, { variant: 'text', disabled: false, loading: false });
    await page.mouse.move(0, 0);
    const look = () => button(page).evaluate(el => {
      const label = el.querySelector('span, [dir="auto"]') || el, box = el.getBoundingClientRect();
      return { height: Math.round(box.height), color: getComputedStyle(label).color,
        underline: [el, label].some(node => getComputedStyle(node).textDecorationLine.includes('underline')) };
    });
    // appColors: text-secondary #445566 at rest, text #0B1723 on hover; one 20px text line, no button height.
    await expect.poll(look).toEqual({ height: 20, color: 'rgb(68, 85, 102)', underline: false });
    await button(page).hover();
    await expect.poll(look).toEqual({ height: 20, color: 'rgb(11, 23, 35)', underline: true });
  });

  test(`${platform}: inline link and text take the paragraph's size and line height`, async ({ page }) => {
    await openFixture(page, platform, '', 'button-design');
    const actions = page.getByTestId('inline').getByRole('button');
    await expect(actions).toHaveCount(2);
    for (const name of ['환불 정책', '나중에']) {
      const action = page.getByTestId('inline').getByRole('button', { name });
      const type = await action.evaluate(el => {
        const label = el.querySelector('span') || el, style = getComputedStyle(label);
        return { size: style.fontSize, line: style.lineHeight };
      });
      expect(type).toEqual({ size: '16px', line: '24px' });
    }
  });

  test(`${platform}: keyboard execution, focus and repeated short loading preserve the action contract`, async ({ page }) => {
    await page.clock.install({ time: new Date('2026-09-26T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-09-26T00:00:01Z'));
    await openFixture(page, platform, '', 'button-design');
    await page.keyboard.press('Tab');
    await expect(button(page)).toBeFocused();
    await expect(button(page)).toHaveCSS('outline-width', '2px');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await expect(page.getByTestId('events')).toHaveText('2');
    await configure(page, { loading: true });
    await refusing(page, platform);
    await configure(page, { loading: false });
    await refusing(page, platform);
    await configure(page, { loading: true });
    await page.clock.runFor(450);
    await refusing(page, platform);
    await configure(page, { loading: false });
    await page.clock.runFor(10);
    await expect(button(page)).toBeEnabled();
    await expect(button(page)).not.toHaveAttribute('aria-busy', 'true');
    await button(page, 'icon').click();
    await expect(page.getByTestId('events')).toHaveText('3');
  });

  test(`${platform}: initially loading buttons keep their accessible name and release after completion`, async ({ page }) => {
    await openFixture(page, platform, '?loading', 'button-design');
    await refusing(page, platform);
    const before = await boxes(page);
    await configure(page, { loading: false });
    await expect(button(page)).toBeEnabled();
    expect(await boxes(page)).toEqual(before);
    await expect(button(page)).toHaveAccessibleName('변경 사항 저장');
  });

  test(`${platform}: a loading button keeps keyboard focus and refuses presses without disabling`, async ({ page }) => {
    await openFixture(page, platform, '', 'button-design');
    await page.keyboard.press('Tab');
    await expect(button(page)).toBeFocused();
    await configure(page, { loading: true });
    await expect(button(page)).toBeFocused();
    await expect(button(page)).toHaveAttribute('aria-busy', 'true');
    await expect(button(page)).not.toHaveAttribute('disabled', /.*/);
    if (platform !== 'native') {
      await expect(button(page)).toHaveAttribute('aria-disabled', 'true');
      await expect(button(page)).toHaveCSS('cursor', 'progress');
    }
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    // Playwright waits for an aria-disabled target to enable; force sends the click the user would.
    await button(page).click({ force: true });
    await expect(page.getByTestId('events')).toHaveText('0');
  });

  test(`${platform}: a click on a button still reaches page-level listeners`, async ({ page }) => {
    // React Native Web's press responder stops the DOM click itself; devices have no page-level listeners.
    test.skip(platform === 'native', 'React Native Web stops press clicks in its responder');
    await openFixture(page, platform, '', 'button-design');
    await page.evaluate(() => { (window as any).bubbled = 0; document.addEventListener('click', () => { (window as any).bubbled++; }); });
    await button(page).click();
    await expect(page.getByTestId('events')).toHaveText('1');
    expect(await page.evaluate(() => (window as any).bubbled)).toBe(1);
  });

  test(`${platform}: a prefix node sits in the icon box and follows the icon's loading and disabled rules`, async ({ page }) => {
    await openFixture(page, platform, '', 'button-design');
    const host = button(page, 'node'), node = page.getByTestId('node').locator('[data-node]');
    const [b, box, icon] = await Promise.all([host.boundingBox(), node.locator('..').boundingBox(), button(page, 'prefix').boundingBox()]);
    // md: a 16px box at the 12px icon-side inset, like prefixIcon; the 20px node is clipped, the button keeps its height.
    expect(box!.width).toBe(16);
    expect(box!.height).toBe(16);
    expect(Math.round(box!.x - b!.x)).toBe(12);
    expect(b!.height).toBe(icon!.height);
    await configure(page, { loading: true });
    await expect(node).toHaveCount(0);
    await configure(page, { loading: false, disabled: true });
    await expect(node).toHaveCount(1);
    await expect.poll(() => node.locator('..').evaluate(el => Number(getComputedStyle(el).opacity))).toBeLessThan(1);
  });

  test(`${platform}: a link button is underlined at rest and keeps no shape`, async ({ page }) => {
    await openFixture(page, platform, '', 'button-design');
    await configure(page, { variant: 'link', disabled: false, loading: false });
    // The line belongs to the label text on Native (Text) and to the button on the web.
    const line = () => button(page).evaluate((el, native) => {
      const text = native ? el.querySelector('[dir="auto"]') || el : el;
      return getComputedStyle(text).textDecorationLine;
    }, platform === 'native');
    await expect.poll(line).toBe('underline');
    await expect(button(page)).toHaveCSS('border-radius', '0px');
    await expect(button(page)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });
}
