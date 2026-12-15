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
    await table.getByRole('button', { name: '행 복원' }).click();
    await expect(table.getByRole('checkbox', { name: '행 선택 계획서 1' })).not.toBeChecked();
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

// r3: selections across refreshes, locked and controlled inputs, group actions and card layout.
for (const platform of ['react', 'vue3', 'native']) {
  test(`${platform}: refreshed selections, locked selections and rejected controlled changes`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const box = (id: string, name: string) => page.getByTestId(id).getByRole('checkbox', { name, exact: true });
    const log = page.getByTestId('selection-log');
    const paged = page.getByTestId('paged');
    await box('paged', '행 선택 보고서 1').click();
    await paged.getByRole('button', { name: '다음', exact: true }).click();
    await expect(box('paged', '행 선택 새 보고서')).toBeChecked();
    await paged.getByRole('button', { name: '다음', exact: true }).click();
    await box('paged', '행 선택 계획서 1').click();
    await expect(log).toHaveText('새 보고서,계획서 1');

    await page.getByTestId('clear').getByRole('button', { name: '선택 해제', exact: true }).click();
    await expect(log).toHaveText('고객센터 개편');
    await expect(page.getByTestId('lockedOnly').getByRole('button', { name: '선택 해제', exact: true })).toBeDisabled();
    await expect(page.getByTestId('lockedOnly').getByRole('textbox', { name: '표 검색' })).toBeVisible();
    const one = box('controlled', '행 선택 브랜드 웹사이트');
    await one.click();
    await expect(log).toHaveText('브랜드 웹사이트');
    await expect(one).not.toBeChecked();
    const partial = box('partial', '전체 선택');
    await partial.click();
    await expect(log).toHaveText('브랜드 웹사이트,고객센터 개편,결제 화면 개선');
    await expect(partial).toBeChecked({ indeterminate: true });
    if (platform !== 'native') {
      await one.press('Space');
      await expect(one).not.toBeChecked();
      await partial.press('Space');
      await expect(partial).toBeChecked({ indeterminate: true });
    }
  });

  test(`${platform}: group actions respect search, closed groups, locked rows and earlier choices`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const locked = page.getByTestId('mixedGroup');
    await expect(locked.getByRole('button', { name: '계획서 모두 선택' })).toBeDisabled();
    for (const id of ['grouped', 'groupedCards', 'groupedList']) {
      if (id !== 'grouped') await page.setViewportSize({ width: 375, height: 900 });
      const group = page.getByTestId(id), search = group.getByRole('textbox', { name: '표 검색' });
      const toggle = (name: string) => group.getByRole('button', { name, exact: true });
      await group.getByRole('checkbox', { name: '행 선택 보고서 1' }).click();
      await expect(group.getByText('2개 중 1개 선택', { exact: true })).toBeVisible();
      await toggle('보고서 모두 선택').click();
      await expect(group.getByText('2개 선택', { exact: true })).toBeVisible();
      await search.fill('계획서');
      await toggle('계획서 모두 선택').click();
      await expect(group.getByText('3개 선택', { exact: true })).toBeVisible();
      await search.fill('보고서 2');
      await toggle('보고서 선택 해제').click();
      await expect(page.getByTestId('selection-log')).toHaveText('보고서 1,계획서 1');
      await search.fill('');
      await expect(group.getByRole('checkbox', { name: '행 선택 보고서 1' })).toBeChecked();
      await expect(group.getByRole('checkbox', { name: '행 선택 보고서 2' })).not.toBeChecked();
      await toggle('계획서 선택 해제').click();
      await expect(page.getByTestId('selection-log')).toHaveText('보고서 1');
    }
  });
  test(`${platform}: a sticky group action stays in reach during horizontal scrolling`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('stickyGroup');
    const button = table.getByRole('button', { name: '보고서 모두 선택', exact: true });
    const left = (await table.boundingBox())!.x;
    const offset = async () => Math.round((await button.boundingBox())!.x - left);
    await expect.poll(async () => (await offset()) + (await button.boundingBox())!.width).toBeLessThanOrEqual(321);
    const start = await offset();
    await table.evaluate(root => {
      const scroller = [...root.querySelectorAll<HTMLElement>('*')].find(el => el.scrollWidth > el.clientWidth + 1 && ['auto','scroll'].includes(getComputedStyle(el).overflowX))!;
      scroller.scrollLeft = 160;
      scroller.dispatchEvent(new Event('scroll'));
    });
    await expect.poll(async () => Math.abs(await offset() - start)).toBeLessThanOrEqual(1);
    await button.click();
    await expect(table.getByText('2개 선택', { exact: true })).toBeVisible();
  });
  if (platform !== 'native') test(`${platform}: sticky offsets follow the column order through grouped headers`, async ({ page }) => {
    await openFixture(page, platform, '', 'table-review');
    const table = page.getByTestId('groupedSticky');
    await table.locator('.kjun-table-scroll').evaluate(el => { el.scrollLeft = 340; });
    const values = await table.locator('tbody tr').first().evaluate(row => [...row.querySelectorAll('td[data-sticky-col]')]
      .map(td => Math.round(td.getBoundingClientRect().left - row.closest('.kjun-table-scroll')!.getBoundingClientRect().left)));
    expect(values).toEqual([0,112,208]);
  });
  test(`${platform}: mobile card groups, covered highlights and loading tile widths`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 900 });
    await openFixture(page, platform, '', 'table-review');
    await expect(page.getByTestId('card').getByText('김서연', { exact: true })).toHaveCount(1);
    await expect(page.getByTestId('card').getByRole('group', { name: '수치', exact: true })).toHaveCount(3);
    for (const id of ['spans', 'spanRows', 'spanTiles']) {
      const table = page.getByTestId(id);
      await expect(table.getByRole('listitem')).toHaveCount(3);
      await expect(table.getByText('3', { exact: true })).toHaveCount(id === 'spanTiles' ? 1 : 0);
      await expect(table.getByText('5', { exact: true })).toHaveCount(1);
    }
    const tiles = page.getByTestId('tiles');
    const width = (loaded: boolean) => tiles.evaluate((node, ready) => {
      const list = [...node.querySelectorAll('[aria-label="타일"]')].at(-1)!;
      const first = ready ? list.querySelector('[role="listitem"]') : list.querySelector('[aria-hidden="true"]');
      return Math.round(first!.getBoundingClientRect().width);
    }, loaded);
    await expect.poll(() => width(false)).toBeGreaterThan(100);
    const before = await width(false);
    await tiles.getByRole('button', { name: '다음', exact: true }).click();
    await expect(tiles.getByRole('listitem')).toHaveCount(4);
    await expect.poll(() => width(true)).toBe(before);
  });
}
