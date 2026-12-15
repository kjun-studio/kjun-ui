import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) test(`${width}px: catalog and token pages stay adjacent in reading navigation`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/catalog?platform=react');
  const searchTrigger = page.getByRole('button', { name: '문서 검색', exact: true });
  await expect(searchTrigger).toBeEnabled();
  if (width < 768) await page.getByRole('button', { name: '탐색 메뉴', exact: true }).click();
  const nav = page.getByRole('navigation', { name: '문서 탐색', exact: true });
  await expect(nav.getByRole('link', { name: '전체 지원 현황', exact: true })).toBeVisible();
  await expect(nav.locator('a[href^="/verification"]')).toHaveCount(0);
  if (width < 768) await page.keyboard.press('Escape');

  await expect(page.locator('.page-navigation a').last()).toHaveAttribute('href', '/tokens?platform=react');
  await page.locator('.page-navigation a').last().click();
  await expect(page).toHaveURL(/\/tokens\?platform=react$/);
  await expect(page.locator('.page-navigation a').first()).toHaveAttribute('href', '/catalog?platform=react');
});

test('retired history page and original downloads are unavailable', async ({ request }) => {
  for (const path of [
    '/verification',
    '/downloads/verification/verification-v0.3.0.md',
    '/downloads/verification/collapse-reorder-verification.md',
    '/downloads/accessibility/a11y-20260914T032647960Z-f673711f.json',
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
