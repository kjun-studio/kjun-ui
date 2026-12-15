import { expect, test } from '@playwright/test';

for (const platform of ['vue3', 'react', 'native']) {
  test(platform + ': disclosure and reorder examples use the public components', async ({ page }) => {
    await page.goto('/components/collapse?platform=' + platform);
    const frame = page.frameLocator('#preview .playground iframe');
    const text = frame.getByText('완료한 작업도 표시합니다.');
    await expect(text).toBeVisible();
    await frame.getByRole('button', { name: '상세 조건', exact: true }).click();
    await expect(text).toHaveCount(0);
    await expect(page.locator('#usage pre').first()).toContainText('KjunCollapse');
    await page.goto('/components/reorder?platform=' + platform);
    await frame.getByRole('button', { name: '자료 수집 아래로 이동', exact: true }).click();
    await expect(frame.getByRole('button', { name: '초안 작성 위로 이동', exact: true })).toBeDisabled();
    await expect(page.locator('#usage pre').first()).toContainText(platform === 'vue3' ? 'v-model:order' : 'onOrderChange');
  });
}
