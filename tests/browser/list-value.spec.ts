import { expect, test, type Page } from '@playwright/test';
import { openFixture } from './packed-fixture';

// The bar under each row's text and the row's value, measured per row.
const measure = (page: Page, section: string, native: boolean) => page.getByTestId(section).evaluate((root, native) => {
  const round = (n: number) => Math.round(n * 2) / 2;
  const bars = [...root.querySelectorAll<HTMLElement>(native ? '[role="progressbar"]' : '[data-bar]')];
  return bars.map(bar => {
    const box = bar.getBoundingClientRect();
    return { left: round(box.left), width: round(box.width), top: round(box.top) };
  });
}, native);
const box = async (page: Page, section: string, text: string) => (await page.getByTestId(section).getByText(text, { exact: true }).boundingBox())!;

for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: a value on the title line leaves the description and content the full text width`, async ({ page }) => {
    await openFixture(page, platform, '', 'list-value');
    const native = platform === 'native';
    const side = await measure(page, 'side', native), title = await measure(page, 'title', native);
    expect(side).toHaveLength(3); expect(title).toHaveLength(3);
    // Beside the text, a longer value leaves a shorter bar.
    expect(side[2].width).toBeLessThan(side[1].width);
    // On the title line every bar has the same width, wider than any of the rows above, from the same start line.
    expect(new Set(title.map(bar => bar.width)).size).toBe(1);
    expect(title[0].width).toBeGreaterThan(Math.max(...side.map(bar => bar.width)));
    expect(new Set([...side, ...title].map(bar => bar.left)).size).toBe(1);
    // The value shares the title's line and still ends where a value beside the text ends.
    for (const [name, value] of [['식비', '412,300원'], ['주거·관리비', '1,250,000원']]) {
      const heading = await box(page, 'title', name), amount = await box(page, 'title', value), beside = await box(page, 'side', value);
      expect(Math.abs((heading.y + heading.height / 2) - (amount.y + amount.height / 2))).toBeLessThan(1.5);
      expect(Math.abs((amount.x + amount.width) - (beside.x + beside.width))).toBeLessThan(1);
    }
    // The description now runs under the value instead of stopping before it.
    const description = await box(page, 'title', '고정 지출, 매달 25일 자동이체'), row = title[2];
    expect(description.x).toBeCloseTo(row.left, 0);
  });
}

for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform} 스위치와 섹션의 선택값을 독립적으로 변경한다`, async ({ page }) => {
    await openFixture(page, platform, '', 'list-value');
    const toggle = page.getByRole('switch', { name: '독립 스위치' });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(page.getByTestId('changes')).toHaveText('0');
    await expect(toggle.locator('.kjun-list-check,.kjun-list-mark,.kjun-list-chevron')).toHaveCount(0);
  });

  test(`${platform} 제목 옆 화살표와 처리 중 표시가 금액을 밀지 않는다`, async ({ page }) => {
    await openFixture(page, platform, '', 'list-value');
    const link = page.getByRole('link', { name: /결제.*신규.*12,000원/ });
    const right = async (text: string) => page.getByText(text, { exact: true }).evaluate(node => node.getBoundingClientRect().right);
    const edge = await right('30,000원');
    const check = async () => {
      for (const amount of ['12,000원', '23,000원', '잔액 18,000원']) expect(Math.abs(await right(amount) - edge)).toBeLessThan(1);
    };
    await check();
    await expect(link).toHaveAttribute('href', '#pay');
    if (platform !== 'native') {
      await expect(link.locator('.kjun-list-title-indicator .kjun-list-chevron')).toHaveCount(1);
      await expect(link).toHaveAccessibleDescription('오늘 잔액 18,000원');
    }
    const change = page.getByRole('button', { name: '처리 전환' });
    await link.focus();
    await change.evaluate(button => (button as HTMLButtonElement).click());
    await expect(link).toHaveAttribute('aria-busy', 'true');
    await expect(link).not.toHaveAttribute('href');
    if (platform !== 'native') {
      await expect(link).toBeFocused();
      await expect(link).toHaveAttribute('tabindex', '0');
      await expect(link.locator('.kjun-list-title-indicator .kjun-list-busy')).toHaveCount(1);
    }
    await check();
    await link.click({ button: 'middle' });
    await link.press('Enter');
    expect(new URL(page.url()).hash).toBe('');
    await change.click();
    await expect(link).toHaveAttribute('href', '#pay');
    await check();
  });

  test(`${platform} ListItem 안의 기본 목록은 바깥 목록의 글꼴을 따르지 않는다`, async ({ page }) => {
    await openFixture(page, platform, '', 'list-value');
    const style = (variant: string) => page.getByText('안쪽 ' + variant, { exact: true }).evaluate(el => {
      const s = getComputedStyle(el);
      return [s.fontSize, s.fontWeight, s.color, s.lineHeight];
    });
    const base = await style('default');
    expect(await style('open')).toEqual(base);
    expect(await style('details')).toEqual(base);
    const sizes = await page.getByText('3,500원', { exact: true }).evaluateAll(nodes => nodes.map(n => getComputedStyle(n).fontSize));
    expect(sizes).toEqual([base[0], base[0], base[0]]);
  });
}
