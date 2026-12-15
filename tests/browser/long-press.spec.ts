import { expect, test, type Locator } from '@playwright/test';
import { openFixture } from './packed-fixture';

// Native here is React Native Web. A real mouse press runs its PressResponder.
const hold = (target: Locator) => target.click({ delay: 650 });
for (const platform of ['react', 'vue3', 'native']) {
  test(platform + ': a hold invokes only the secondary action and a fresh tap still works', async ({ page }) => {
    await openFixture(page, platform, '', 'long-press');
    const log = page.getByTestId('log');
    let expected = '';
    // The previous element loses focus between pointerdown and the hold.
    await page.getByRole('button', { name: 'Ordinary' }).focus();
    for (const name of ['Tile', 'Row', 'Card', 'Send', 'Inline']) {
      const target = page.getByRole('button', { name, exact: true });
      await hold(target);
      await expect(log).toHaveText(expected += 'L');
      await target.click();
      await expect(log).toHaveText(expected += name === 'Send' && platform !== 'native' ? 'PF' : 'P');
    }
    await hold(page.getByRole('link', { name: 'Link' }));
    await expect(log).toHaveText(expected += 'L');
    expect(new URL(page.url()).hash).toBe('');
    const toggle = page.getByRole('switch');
    await hold(toggle);
    await expect(log).toHaveText(expected += 'L');
    await toggle.click();
    await expect(log).toHaveText(expected += 'SP');
    await hold(page.getByRole('button', { name: 'Hold only' }));
    await expect(log).toHaveText(expected += 'L');
    await page.getByRole('button', { name: 'More' }).click();
    await expect(log).toHaveText(expected + 'A');
  });

  test(platform + ': a normal hold, blocked controls, a static card and a disabled mid-press tile', async ({ page }) => {
    await openFixture(page, platform, '', 'long-press');
    const log = page.getByTestId('log');
    await hold(page.getByRole('button', { name: 'Ordinary' }));
    await expect(log).toHaveText('P');
    await hold(page.getByText('Plain', { exact: true }));
    for (const name of ['Disabled', 'Loading', 'Busy']) {
      await page.getByRole('button', { name, exact: true }).click({ force: true, delay: 650 });
    }
    const tile = page.getByRole('button', { name: 'Tile' });
    await tile.hover();
    await page.mouse.down();
    await page.evaluate(() => (window as Window & { lock: () => void }).lock());
    await expect(tile).toHaveAttribute('aria-disabled', 'true');
    await page.waitForTimeout(600);
    await page.mouse.up();
    await expect(log).toHaveText('P');
  });

  test(platform + ': mouse menu and Shift+Enter are alternatives to a hold', async ({ page }) => {
    await openFixture(page, platform, '', 'long-press');
    const log = page.getByTestId('log');
    let expected = '';
    for (const name of ['Tile', 'Card', 'Row', 'Send', 'Inline']) {
      const target = page.getByRole('button', { name, exact: true });
      await expect(target).toHaveAttribute('aria-keyshortcuts', 'Shift+Enter');
      await target.press('Shift+Enter');
      await expect(log).toHaveText(expected += 'L');
      await target.click({ button: 'right' });
      await expect(log).toHaveText(expected += 'L');
    }
  });

  if (platform === 'native') continue;
  test(platform + ': touch holds consume contextmenu and click, movement cancels', async ({ page }) => {
    await openFixture(page, platform, '', 'long-press');
    const log = page.getByTestId('log');
    const tile = page.getByRole('button', { name: 'Tile' });
    const touch = { pointerId: 3, pointerType: 'touch', isPrimary: true, button: 0, clientX: 24, clientY: 24 };
    await tile.dispatchEvent('pointerdown', touch);
    await expect(log).toHaveText('L');
    await tile.dispatchEvent('contextmenu', { button: 2 });
    await tile.dispatchEvent('pointerup', touch);
    await tile.dispatchEvent('click', { detail: 1 });
    await expect(log).toHaveText('L');
    await tile.dispatchEvent('pointerdown', touch);
    await tile.dispatchEvent('pointermove', { ...touch, clientY: 42 });
    await page.waitForTimeout(600);
    await tile.dispatchEvent('pointerup', touch);
    await tile.press('Enter');
    await expect(log).toHaveText('LP');
    const ordinary = page.getByRole('button', { name: 'Ordinary' });
    expect(await ordinary.evaluate(el => el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })))).toBe(true);
  });
}
