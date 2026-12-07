import { expect, test } from '@playwright/test';
import { openFixture } from './packed-fixture';
// Table review r1: expanded panel span, rowSelectable, uncontrolled selection, client search, summary labels, list rows.

for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: locked rows, internal selection, a client search and the total's name`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('locked');
    // rowSelectable: the locked row's box is off and select all takes only the open rows.
    await expect(table.getByRole('checkbox', { name: '행 선택 고객센터 개편' })).toBeDisabled();
    const all = table.getByRole('checkbox', { name: '전체 선택', exact: true });
    await all.click();
    // Without a selected prop the table keeps the selection itself.
    await expect(table.getByText('2개 선택', { exact: true })).toBeVisible();
    await expect(all).toBeChecked();
    await table.getByRole('button', { name: '선택 해제', exact: true }).click();
    await expect(table.getByText('2개 선택', { exact: true })).toHaveCount(0);
    // The total row names itself even when its first column has a value of its own (a count).
    await expect(table.getByText(/합계\s*3/)).toBeVisible();
    // searchMode="client": the table filters by name and owner as the query is typed.
    await table.getByRole('textbox', { name: '표 검색' }).fill('박하린');
    await expect(table.getByRole('checkbox', { name: '행 선택 결제 화면 개선' })).toBeVisible();
    await expect(table.getByRole('checkbox', { name: '행 선택 고객센터 개편' })).toHaveCount(0);
  });

  if (platform !== 'native') test(`${platform}: an expanded panel spans the whole row`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('expanded');
    const header = await table.locator('thead tr').first().locator('th').count();
    await expect(table.locator('.kjun-table-expanded > td')).toHaveAttribute('colspan', String(header));
    // Each toggle is named by its row, and the utility header says what its column holds.
    await expect(table.getByRole('button', { name: '행 확장 브랜드 웹사이트', exact: true })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: '상세 보기' })).toHaveCount(1);
  });

  test(`${platform}: a narrow list with checkboxes keeps them reachable and is a list of rows`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('list');
    await expect(table.getByRole('list', { name: '목록 표' }).getByRole('listitem')).toHaveCount(3);
    // A row with a checkbox is not one button that would swallow it on a device.
    await expect(table.getByRole('button', { name: '브랜드 웹사이트', exact: true })).toHaveCount(0);
    await table.getByRole('checkbox', { name: '행 선택 브랜드 웹사이트' }).click();
    await expect(table.getByText('1개 선택', { exact: true })).toBeVisible();
  });
}

// Table review r2: search results, the selection bar during a search, removed rows, shift ranges, sticky columns.
for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: a search with no rows says so and the selection bar names the search`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('removable');
    const search = table.getByRole('textbox', { name: '표 검색' });
    await search.fill('zzz');
    await expect(table.getByText('‘zzz’에 맞는 결과가 없습니다', { exact: true })).toBeVisible();
    await search.fill('보고서');
    await table.getByRole('checkbox', { name: '행 선택 보고서 1' }).click();
    await expect(table.getByText('1개 선택', { exact: true })).toBeVisible();
    await expect(table.getByText('‘보고서’ 검색 결과', { exact: true })).toBeVisible();
    await table.getByRole('button', { name: '검색 결과 전체 선택', exact: true }).click();
    // Select all took only the two reports the search shows.
    await expect(table.getByText('2개 선택', { exact: true })).toBeVisible();
  });

  test(`${platform}: rows the app removes leave an internal selection`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('removable');
    await table.getByRole('checkbox', { name: '행 선택 계획서 1' }).click();
    await expect(table.getByText('1개 선택', { exact: true })).toBeVisible();
    await table.getByRole('button', { name: '선택 행 지우기', exact: true }).click();
    await expect(table.getByRole('checkbox', { name: '행 선택 계획서 1' })).toHaveCount(0);
    await expect(table.getByText('1개 선택', { exact: true })).toHaveCount(0);
  });

  if (platform !== 'native') test(`${platform}: shift+click selects the range from the last box used, skipping locked rows`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('locked');
    await table.getByRole('checkbox', { name: '행 선택 브랜드 웹사이트' }).click();
    await table.getByRole('checkbox', { name: '행 선택 결제 화면 개선' }).click({ modifiers: ['Shift'] });
    await expect(table.getByText('2개 선택', { exact: true })).toBeVisible();
    await expect(table.getByRole('checkbox', { name: '행 선택 고객센터 개편' })).not.toBeChecked();
    await table.getByRole('checkbox', { name: '행 선택 브랜드 웹사이트' }).click({ modifiers: ['Shift'] });
    await expect(table.getByText(/개 선택$/)).toHaveCount(0);
  });

  test(`${platform}: a sticky first column stays while the grid scrolls sideways`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('sticky');
    const name = table.getByText('보고서 1', { exact: true }), kind = table.getByText('종류', { exact: true });
    const start = (await name.boundingBox())!.x, kindStart = (await kind.boundingBox())!.x;
    await table.evaluate(root => {
      const scroller = [root, ...root.querySelectorAll<HTMLElement>('*')].find(node => node.scrollWidth > node.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(node).overflowX))!;
      scroller.scrollLeft = 120;
      scroller.dispatchEvent(new Event('scroll'));
    });
    await expect.poll(async () => (await kind.boundingBox())!.x).toBeLessThan(kindStart - 60);
    await expect.poll(async () => Math.abs((await name.boundingBox())!.x - start)).toBeLessThanOrEqual(1);
    if (platform !== 'native') {
      await expect(table.locator('.kjun-table-scroll')).toHaveAttribute('data-scrolled-x', /.*/);
      await expect(table.locator('td[data-sticky-edge]').first()).toHaveText('보고서 1');
      // Design r2 D2: a table with sticky columns separates its borders so every rule moves with its cell.
      expect(await table.locator('table').evaluate(node => getComputedStyle(node).borderCollapse)).toBe('separate');
    }
  });
}
