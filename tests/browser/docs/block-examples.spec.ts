import { expect, test, type Page } from '@playwright/test';
import { openExampleSettings } from './example-settings';

async function choosePreset(page: Page, name: string) {
  await openExampleSettings(page);
  const preset = page.locator('.playground').getByRole('button', { name: '프리셋', exact: true });
  await preset.click();
  await page.getByRole('option', { name, exact: true }).click();
  await expect(preset).toBeFocused();
  await expect(page.locator('.playground')).toHaveAttribute('data-ready', 'true');
}

for (const platform of ['vue3', 'react', 'native']) {
  test(platform + ': disclosure examples use the public component', async ({ page }) => {
    await page.goto('/components/collapse?platform=' + platform);
    const frame = page.frameLocator('#preview .playground iframe');
    const text = frame.getByText('완료한 작업도 표시합니다.');
    await expect(text).toBeVisible();
    await frame.getByRole('button', { name: '상세 조건', exact: true }).click();
    await expect(text).toHaveCount(0);
    await expect(page.locator('#usage pre').first()).toContainText('KjunCollapse');
    await choosePreset(page, '입력 상태 유지');
    const input = frame.getByRole('textbox');
    await input.fill('보관할 검색어');
    const panel = frame.locator('#detail-conditions');
    const saved = await input.elementHandle();
    const toggle = frame.getByRole('button', { name: '상세 조건', exact: true });
    // 고정된 상단 바에 가린 채 스크롤하는 동안 누르면 클릭이 버튼에 닿지 않는다.
    const press = async () => {
      await toggle.evaluate(button => button.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await toggle.click();
    };
    await press();
    await expect(input).toHaveCount(0);
    await expect(panel).toHaveCSS('display', 'none');
    await expect(panel.locator('input')).toHaveCount(1);
    await press();
    await expect(input).toHaveValue('보관할 검색어');
    expect(await input.evaluate((el, previous) => el === previous, saved)).toBe(true);

    await openExampleSettings(page);
    const retain = page.locator('.playground').getByRole('switch', { name: '입력 상태 유지', exact: true });
    await retain.press('Space');
    await expect(retain).not.toBeChecked();
    await expect(page.locator('.playground')).toHaveAttribute('data-ready', 'true');
    await input.fill('닫으면 지울 검색어');
    await expect(panel).toHaveCSS('overflow', 'visible');
    await press();
    await expect(panel.locator('input')).toHaveCount(0);
    await press();
    await expect(input).toHaveValue('');
  });

  test(platform + ' Reorder 프리셋은 실제 이동을 반영하고 기본 코드는 유지한다', async ({ page }) => {
    await page.goto('/components/reorder?platform=' + platform);
    const preview = page.locator('#preview .playground');
    await expect(preview).toHaveAttribute('data-ready', 'true');
    const frame = preview.frameLocator('iframe');
    const showList = () => frame.getByRole('list', { name: '작업 순서', exact: true })
      .evaluate(list => list.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await frame.getByRole('button', { name: '자료 수집 아래로 이동', exact: true }).click();
    await expect(frame.getByRole('button', { name: '초안 작성 위로 이동', exact: true })).toBeDisabled();
    const basic = page.locator('#usage pre').first();
    await expect(basic).toContainText(platform === 'vue3' ? 'v-model:order' : 'onOrderChange');
    const initialCode = await basic.innerText();
    await choosePreset(page, '중첩 편집');
    const fields = frame.getByRole('textbox');
    await expect(fields).toHaveCount(2);
    await fields.first().fill('검색 결과');
    if (platform === 'native') {
      await frame.getByRole('button', { name: '자료 찾기 아래로 이동', exact: true }).click();
    } else {
      const grip = frame.getByRole('button', { name: '자료 찾기 순서 바꾸기', exact: true });
      await grip.press('Enter');
      await grip.press('ArrowDown');
      await grip.press('Enter');
    }
    await expect(fields.nth(1)).toHaveValue('검색 결과');
    await expect(fields.first()).toHaveValue('출처 확인');
    await choosePreset(page, '위치 고정');
    await showList();
    await expect(frame.getByText('고정', { exact: true })).toBeVisible();
    await expect(frame.getByRole('button', { name: '초안 작성 아래로 이동', exact: true })).toBeDisabled();
    await frame.getByRole('button', { name: '자료 수집 아래로 이동', exact: true }).click();
    await expect(frame.getByRole('button', { name: '자료 수집 아래로 이동', exact: true })).toBeDisabled();
    await expect(frame.getByRole('button', { name: '자료 수집 위로 이동', exact: true })).toBeEnabled();
    // 기본 사용법은 미리보기 설정과 독립적이다. 프리셋별 코드는 usage-examples 단위 테스트에서 검사한다.
    await expect(basic).toHaveText(initialCode, { useInnerText: true });
    await choosePreset(page, '손잡이 메뉴');
    // 설정으로 스크롤한 뒤에는 상단 바로가기 아래로 목록과 이동 메뉴가 모두 보이게 한다.
    await showList();
    await expect(basic).toHaveText(initialCode, { useInnerText: true });
    if (platform === 'native') {
      await expect(frame.getByRole('button', { name: '자료 수집 아래로 이동', exact: true })).toBeEnabled();
    } else {
      await frame.getByRole('button', { name: '자료 수집 순서 바꾸기', exact: true }).click();
      await frame.getByRole('menuitem', { name: '아래로 이동' }).click();
      await expect(frame.locator('.kjun-reorder').getByRole('status')).toContainText('자료 수집, 3개 중 2번째로 이동');
    }
  });
}
