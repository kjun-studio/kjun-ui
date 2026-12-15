import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { tableDesignExamples } from '../../../shared/table-examples';
import { presetConfig } from '../../../shared/example-registry';
// @ts-ignore Verification compiles copied examples against installed tarballs.
import { prepareExample, compileEntries } from '../../../scripts/example-consumers.mjs';
// @ts-ignore Local server for generated packed previews.
import { servePreviews } from '../../../scripts/guide-capture.mjs';

let server: { url: string; close: () => Promise<void> };
test.beforeAll(async () => { server = await servePreviews(); });
test.afterAll(async () => { await server.close(); });

test('Table API distinguishes controlled group values from row-detail keys on all platforms', async ({ page }) => {
  test.setTimeout(120000);
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const platform of ['react', 'vue3', 'native']) {
      await page.goto('/components/table?platform=' + platform);
      const api = page.locator('#api');
      const group = api.getByRole('table', { name: '속성', exact: true }).getByRole('row').filter({
        has: page.locator('code.api-member-anchor', { hasText: /^expandedGroups$/ }),
      });
      await expect(group).toContainText('unknown[]');
      await expect(group).toContainText('undefined');
      await expect(group).toContainText('원래 값');
      const name = platform === 'vue3' ? 'update:expandedGroups' : 'onExpandedGroupsChange';
      await expect(api.locator('code.api-member-anchor').filter({ hasText: new RegExp('^' + name + '$') })).toHaveCount(1);
      await expect(page.locator('#guidelines')).toContainText('행 상세 확장(expandedRows)은 행 키 배열');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

test('Table documentation exposes the design examples and runs the selected scenario', async ({ page }) => {
  await page.goto('/components/table?platform=react');
  await expect(page.getByRole('link', { name: '디자인', exact: true })).toHaveAttribute('href', '#table-designs');
  await expect(page.locator('#table-designs [data-guide-case]')).toHaveCount(tableDesignExamples.length);
  const example = page.locator('#table-designs [data-guide-case="table-projects"]');
  await example.scrollIntoViewIfNeeded();
  await expect(example.locator('.guide-running')).toHaveAttribute('data-ready', 'true');
  const frame = example.frameLocator('iframe');
  await frame.getByRole('button', { name: '브랜드 웹사이트 보기', exact: true }).click();
  await expect(frame.getByText('브랜드 웹사이트 상세 보기', { exact: true })).toBeVisible();
  await expect(example.locator('.code-block')).toHaveCount(0);
  await expect(example.getByRole('button', { name: '코드 복사', exact: true })).toHaveCount(0);
});

for (const platform of ['vue3', 'react', 'native'] as const) {
  for (const mode of ['full', 'usage']) {
    test(`${platform} Table ${mode}: design examples render and preserve row interactions`, async ({ page }) => {
      test.setTimeout(180000);
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      const entries: Record<string, string> = {};
      for (const scenario of tableDesignExamples) {
        const config = presetConfig('KjunTable', scenario.id);
        const id = `${scenario.id}-${mode}`;
        entries[id] = await prepareExample(platform, 'KjunTable', id, config.settings, config.values, 'default', undefined, mode);
      }
      const metrics = presetConfig('KjunTable', 'table-metrics');
      const totalsId = 'table-metric-totals-' + mode;
      entries[totalsId] = await prepareExample(platform, 'KjunTable', totalsId, { ...metrics.settings, grouped: true }, metrics.values, 'default', undefined, mode);
      await compileEntries(platform, entries);
      await page.route('**/previews/export-checks/**', async route => {
        const path = new URL(route.request().url()).pathname.split('/export-checks/')[1];
        await route.fulfill({ body: await readFile('artifacts/export-checks/' + path), contentType: path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html' });
      });
      for (const scenario of tableDesignExamples) {
        await page.setViewportSize({ width: scenario.viewportWidth || 1000, height: 1000 });
        await page.goto(`${server.url}/previews/export-checks/${platform}/${scenario.id}-${mode}.html`);
        const text = scenario.settings?.design === '문서 목록' ? (scenario.id === 'table-sticky' ? '서비스 소개서 · 1' : '서비스 소개서')
          : scenario.settings?.design === '수치 비교' ? '온라인 스토어' : '브랜드 웹사이트';
        await expect(page.getByText(text, { exact: true })).toBeVisible();
        if (scenario.id === 'table-groups' || scenario.id === 'table-group-selection') {
          // The export page has 24px margins. The two actions share the trailing edge of a 760px table.
          await page.setViewportSize({ width: 808, height: 900 });
          await page.evaluate(() => document.fonts.ready);
          const expand = page.getByRole('button', { name: '전체 펼치기', exact: true });
          const close = page.getByRole('button', { name: '전체 접기', exact: true });
          await expect.poll(async () => {
            const a = (await expand.boundingBox())!, b = (await close.boundingBox())!;
            return Math.abs(a.y - b.y) < 2 && a.x + a.width < b.x && Math.abs(b.x + b.width - 784) < 2;
          }).toBe(true);
        }
        if (scenario.id === 'table-groups') {
          await expect(page.getByText('고객센터 개편', { exact: true })).toHaveCount(0);
          await page.getByRole('button', { name: '전체 접기', exact: true }).click();
          await expect(page.getByText('브랜드 웹사이트', { exact: true })).toHaveCount(0);
          await page.getByRole('button', { name: '전체 펼치기', exact: true }).click();
          await expect(page.getByText('고객센터 개편', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '진행 중 묶음 접기', exact: true }).click();
          await expect(page.getByText('브랜드 웹사이트', { exact: true })).toHaveCount(0);
        }
        if (scenario.id === 'table-group-selection') {
          const total = page.getByText('12,000,000원', { exact: true });
          await expect.poll(() => total.evaluate(node => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return new Set([...range.getClientRects()].map(rect => Math.round(rect.top))).size;
          })).toBe(1);
          await expect(page.getByRole('button', { name: '완료 모두 선택', exact: true })).toBeDisabled();
          await page.getByRole('button', { name: '진행 중 모두 선택', exact: true }).click();
          await expect(page.getByText('2개 선택', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '검토 대기 모두 선택', exact: true }).click();
          await expect(page.getByText('3개 선택', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '진행 중 선택 해제', exact: true }).click();
          await expect(page.getByText('1개 선택', { exact: true })).toBeVisible();
        }
        if (scenario.id === 'table-projects' || scenario.id === 'table-cards') {
          await expect(page.getByText('진행 중', { exact: true })).toBeVisible();
          await expect(page.getByText('72%', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '브랜드 웹사이트 보기', exact: true }).click();
          await expect(page.getByText('브랜드 웹사이트 상세 보기', { exact: true })).toBeVisible();
        }
        if (scenario.id === 'table-metrics') {
          await expect(page.getByText('32,480,000원', { exact: true })).toBeVisible();
          const column = page.getByRole('button', { name: '매출', exact: true });
          await column.click();
          await expect(page.getByText('정렬 revenue asc', { exact: true })).toBeVisible();
          await column.click();
          await expect(page.getByText('정렬 revenue desc', { exact: true })).toBeVisible();
        }
        if (scenario.id === 'table-selection') {
          await expect(page.getByText('1개 선택', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '선택 항목 확인', exact: true }).click();
          await expect(page.getByText('브랜드 웹사이트 선택 확인', { exact: true })).toBeVisible();
          await page.getByRole('checkbox', { name: /행 선택/ }).nth(1).click();
          await expect(page.getByText('2개 선택', { exact: true })).toBeVisible();
          await page.getByRole('button', { name: '선택 해제', exact: true }).click();
          await expect(page.getByRole('button', { name: '선택 항목 확인', exact: true })).toHaveCount(0);
        }
        if (scenario.id === 'table-locked-search') {
          // rowSelectable: the finished project keeps a disabled box, and select all takes only the open rows.
          await expect(page.getByRole('checkbox', { name: '행 선택 결제 화면 개선', exact: true })).toBeDisabled();
          await page.getByRole('checkbox', { name: '전체 선택', exact: true }).click();
          await expect(page.getByText('2개 선택', { exact: true })).toBeVisible();
          await expect(page.getByRole('checkbox', { name: '전체 선택', exact: true })).toBeChecked();
          await page.getByRole('button', { name: '선택 해제', exact: true }).click();
          // searchMode="client": the table filters by name and owner as the query is typed.
          const search = page.getByRole('textbox', { name: '표 검색', exact: true });
          await search.fill('브랜드');
          await page.getByRole('checkbox', { name: '행 선택 브랜드 웹사이트' }).click();
          const count = page.getByText('1개 선택', { exact: true });
          const clear = page.getByRole('button', { name: '선택 해제', exact: true });
          const confirm = page.getByRole('button', { name: '선택 항목 확인', exact: true });
          for (const width of [375, 320, 472]) {
            await page.setViewportSize({ width: width + 48, height: 900 });
            await page.evaluate(() => document.fonts.ready);
            await expect.poll(async () => {
              const [field, label, reset, action] = await Promise.all([search, count, clear, confirm].map(el => el.boundingBox()));
              if (!field || !label || !reset || !action) return false;
              const compact = width !== 472;
              const order = compact ? label.x + label.width <= reset.x : reset.x < label.x;
              const wrapped = action.y >= field.y + field.height;
              const center = (box: { y: number; height: number }) => box.y + box.height / 2;
              const aligned = Math.abs(center(reset) - center(label)) <= 2 && (wrapped || Math.abs(center(reset) - center(action)) <= 2);
              return aligned && order && wrapped === (width === 320) && Math.abs(action.x + action.width - (width + 24 - 12)) <= 2;
            }).toBe(true);
          }
          await search.fill('고객센터');
          await page.getByRole('checkbox', { name: '행 선택 고객센터 개편' }).click();
          await expect(page.getByText('2개 선택', { exact: true })).toBeVisible();
          await search.fill('박하린');
          await expect(page.getByText('결제 화면 개선', { exact: true })).toBeVisible();
          await expect(page.getByText('브랜드 웹사이트', { exact: true })).toHaveCount(0);
        }
        if (scenario.id === 'table-expansion') {
          await expect(page.getByText(/메인 화면 검토를 마쳤습니다/)).toBeVisible();
          // Each toggle is named by its row ("행 확장 브랜드 웹사이트").
          await page.getByRole('button', { name: '행 확장 브랜드 웹사이트', exact: true }).click();
          await expect(page.getByText(/메인 화면 검토를 마쳤습니다/)).toHaveCount(0);
          await page.getByRole('button', { name: '행 확장 고객센터 개편', exact: true }).click();
          await expect(page.getByText(/문의 분류와 검색 화면/)).toBeVisible();
        }
        if (scenario.id === 'table-card-rows' || scenario.id === 'table-card-tiles') {
          // cardLayout: the owner reads under the title and the budget is the card's large value.
          await expect(page.getByText('김서연', { exact: true })).toBeVisible();
          await expect(page.getByText('4,800,000원', { exact: true })).toBeVisible();
          if (scenario.id === 'table-card-tiles') {
            // Tiles draw no row actions, and the example leaves the actions column out rather than warn.
            await expect(page.getByRole('button', { name: '브랜드 웹사이트 보기', exact: true })).toHaveCount(0);
            const first = (await page.getByText('브랜드 웹사이트', { exact: true }).boundingBox())!, second = (await page.getByText('고객센터 개편', { exact: true }).boundingBox())!;
            expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
            await page.getByText('브랜드 웹사이트', { exact: true }).click();
            await expect(page.getByText(/메인 화면 검토를 마쳤습니다/)).toBeVisible();
          } else {
            const progressLabels = page.getByText('진행률', { exact: true }).filter({ visible: true });
            await expect(progressLabels).toHaveCount(3);
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        }
        if (scenario.id === 'table-sticky-column') {
          // column.sticky: sliding the grid sideways moves the other columns but keeps the first one where it was.
          const name = page.getByText('온라인 스토어', { exact: true }).first(), orders = page.getByText('주문 수', { exact: true }).first();
          const start = (await name.boundingBox())!.x, ordersStart = (await orders.boundingBox())!.x;
          await page.evaluate(() => {
            const scroller = [...document.querySelectorAll<HTMLElement>('body *')].find(node => node.scrollWidth > node.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(node).overflowX));
            scroller!.scrollLeft = 160;
            scroller!.dispatchEvent(new Event('scroll'));
          });
          await expect.poll(async () => (await orders.boundingBox())!.x).toBeLessThan(ordersStart - 100);
          await expect.poll(async () => Math.abs((await name.boundingBox())!.x - start)).toBeLessThanOrEqual(1);
        }
        if (scenario.id === 'table-cards') {
          // Section names are no longer drawn in cards (0.19.0); a gap separates the field groups.
          await expect(page.getByText('진행 현황', { exact: true })).toHaveCount(0);
          await expect(page.getByText('담당', { exact: true })).toHaveCount(0);
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        }
      }
      await page.setViewportSize({ width: 1000, height: 900 });
      await page.goto(`${server.url}/previews/export-checks/${platform}/${totalsId}.html`);
      await expect(page.getByText('2,882', { exact: true })).toBeVisible();
      await expect(page.getByText('74,968,000원', { exact: true })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
}
