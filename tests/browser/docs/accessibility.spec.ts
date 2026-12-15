import { captureReviewViewport } from '../review-captures';
import { test, expect, chromium, type Page } from '@playwright/test';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
const ready = (page: Page) => expect(page.getByRole('button', { name: '문서 플랫폼', exact: true })).toBeEnabled();
const overflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
const labels = ['키보드 동작', '라벨·오류 연결', '포커스 이동·복귀'];

for (const platform of ['vue3', 'react', 'native']) test(`${platform}: component accessibility guidance keeps API links and platform notes`, async ({ page }) => {
  test.setTimeout(120000);
  for (const path of ['button', 'input', 'modal', 'select', 'skeleton', 'feedback']) {
    await page.goto((path === 'feedback' ? '/feedback' : '/components/' + path) + '?platform=' + platform + '#accessibility'); await ready(page);
    await expect(page.locator('#accessibility [data-accessibility-item] h3')).toHaveText(labels);
    const section = page.locator('#accessibility');
    await expect(section.locator('.accessibility-responsibility')).toHaveCount(3);
    await expect(section.locator('.accessibility-status, a[href^="/verification"], a[download]')).toHaveCount(0);
    if (platform === 'native') await expect(section).toContainText('Native Web');
    if (path === 'skeleton') await expect(page.locator('#accessibility')).toContainText('해당 없음 사유');
    if (path === 'input') {
      const api = section.locator('.accessibility-api a').first();
      const href = await api.getAttribute('href');
      expect(href).toContain(`?platform=${platform}#api-${platform}-props-`);
      await api.focus(); await page.keyboard.press('Enter');
      await expect(page).toHaveURL(url => url.hash === '#' + href!.split('#')[1]);
      await expect(page.locator('[id="' + href!.split('#')[1] + '"]')).toBeVisible();
    }
  }
});

test('Vue 3 accessibility links can target a slot instead of a prop', async ({ page }) => {
  await page.goto('/components/side-navigation-layout?platform=vue3#accessibility'); await ready(page);
  const link = page.locator('#accessibility .accessibility-api').first().getByRole('link', { name: 'nav', exact: true });
  await link.click();
  await expect(page).toHaveURL(url => url.hash === '#api-vue3-slots-nav');
  await expect(page.locator('#api-vue3-slots-nav')).toBeInViewport();
});

for (const width of [1600, 390]) test(`${width}px: catalog links to the selected platform's accessibility guide`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  await page.goto('/catalog?q=KjunButton&platform=react#coverage'); await ready(page);
  // The table marks the name cell; the mobile card marks the whole card.
  const row = page.locator('[data-coverage-component="KjunButton"]:visible').locator('xpath=ancestor-or-self::*[self::tr or @role="listitem"][1]');
  // Wide tables state platform columns that are identical for every component once, above the table.
  await expect(width < 720 ? row.locator('.coverage-status') : page.locator('.coverage-uniform-note .coverage-status')).toHaveText(['지원', '지원', '미리보기']);
  await expect(row.locator('a .coverage-status')).toHaveCount(0);
  const link = row.getByRole('link', { name: 'Button 접근성 안내', exact: true });
  await expect(link).toHaveCount(0);
  await row.getByRole('button', { name: 'Button 플랫폼 차이 펼치기', exact: true }).click();
  await expect(link).toHaveAttribute('href', '/components/button?platform=react#accessibility');
  await overflow(page);
  await link.focus(); await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/components\/button\?platform=react#accessibility$/);
  await expect(page.locator('#accessibility [data-accessibility-item] h3')).toHaveText(labels);
  await overflow(page);
  await page.goBack(); await expect(page.getByRole('textbox', { name: '컴포넌트 검색어', exact: true })).toHaveValue('KjunButton');
});

test('actual browser 200% zoom keeps accessibility guidance and API links readable', async () => {
  const directory = await mkdtemp('/tmp/kjun-a11y-zoom-');
  await mkdir(directory + '/Default');
  await writeFile(directory + '/Default/Preferences', JSON.stringify({ partition: { default_zoom_level: { x: Math.log(2) / Math.log(1.2) } } }));
  const context = await chromium.launchPersistentContext(directory, { channel: 'chromium', headless: true, viewport: null, args: ['--window-size=1440,1000'] });
  try {
    const page = await context.newPage(); await page.goto((process.env.KJUN_TEST_URL || 'http://127.0.0.1:4173') + '/components/input?platform=react#accessibility'); await ready(page);
    expect(await page.evaluate(() => devicePixelRatio)).toBeGreaterThanOrEqual(2);
    await expect(page.locator('#accessibility .accessibility-api a').first()).toBeVisible();
    await overflow(page);

    await captureReviewViewport(page, 'artifacts/accessibility-zoom-200.png');
  } finally { await context.close(); await rm(directory, { recursive: true, force: true }); }
});
