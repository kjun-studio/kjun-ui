import { expect, test } from '@playwright/test';
import { openFixture } from './packed-fixture';

for (const platform of ['react', 'vue3', 'native']) {
  test(platform + ': Collapse links the trigger, retains only after first open, and isolates closed input', async ({ page }) => {
    await openFixture(page, platform, '', 'blocks');
    const body = page.locator('#body'), toggle = page.getByText('Toggle', { exact: true });
    const field = body.locator('input'), log = page.getByTestId('log');
    await expect(body).toHaveCount(1);
    await page.getByText('Retain').click();
    await expect(field).toHaveCount(0);
    await toggle.click();
    await expect(log).toHaveText('+');
    await field.fill('draft');
    await page.getByText('Resize').click();
    await expect.poll(async () => Math.round((await body.boundingBox())?.height ?? 0)).toBe(160);
    await expect(log).toHaveText('+');
    await toggle.click();
    await expect(body).toHaveAttribute('aria-hidden', 'true');
    await field.evaluate(node => node.focus());
    await expect(field).not.toBeFocused();
    await expect(log).toHaveText('+-');
    await toggle.click();
    await expect(log).toHaveText('+-+');
    await expect(field).toHaveValue('draft');
    await page.getByText('Retain').click();
    await toggle.click();
    await expect(log).toHaveText('+-+-');
    await expect(field).toHaveCount(0);
  });

  test(platform + ': Collapse cancels interrupted transitions and respects reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openFixture(page, platform, '', 'blocks');
    const toggle = page.getByText('Toggle', { exact: true }), log = page.getByTestId('log');
    await toggle.click();
    await expect(log).toHaveText('+');
    await toggle.evaluate(async button => {
      button.click();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      button.click();
    });
    await expect.poll(async () => Math.round((await page.locator('#body').boundingBox())?.height ?? 0)).toBe(64);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toggle.click();
    await expect(log).toHaveText('+-');
    await expect(page.locator('#body input')).toHaveCount(0);
    await toggle.click();
    await expect(log).toHaveText('+-+');
  });
}
