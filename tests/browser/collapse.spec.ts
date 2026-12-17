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
    await expect(body).toHaveCSS('overflow', 'visible');
    await field.fill('draft');
    await page.getByText('Resize').click();
    await expect.poll(async () => Math.round((await body.boundingBox())?.height ?? 0)).toBe(160);
    await expect(log).toHaveText('+');
    await expect(body).toHaveCSS('overflow', 'visible');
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

  test(platform + ': 보존한 본문은 닫은 뒤 간격을 남기지 않고 동작 설정이 바뀌어도 계속 숨는다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openFixture(page, platform, '', 'blocks');
    const body = page.locator('#body'), log = page.getByTestId('log');
    const toggle = page.getByText('Toggle', { exact: true }), retain = page.getByText('Retain', { exact: true });
    await body.evaluate(el => {
      Object.assign(el.parentElement!.style, { display: 'flex', flexDirection: 'column', gap: '8px' });
    });
    const gap = () => body.evaluate(el => el.nextElementSibling!.getBoundingClientRect().top - el.previousElementSibling!.getBoundingClientRect().bottom);
    const initial = await gap();
    expect(initial).toBe(8);
    await retain.click();
    await toggle.click();
    await expect(log).toHaveText('+');
    await body.locator('input').fill('임시 입력');
    await toggle.click();
    await expect(log).toHaveText('+-');
    await expect(body).toHaveCSS('display', 'none');
    expect(await gap()).toBe(initial);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await body.evaluate(async el => {
      for (let i = 0; i < 5; i++) {
        await new Promise(requestAnimationFrame);
        if (el.getClientRects().length || el.getAnimations().length) throw Error('닫힌 본문이 다시 표시됨');
      }
    });
    await toggle.click();
    await expect(log).toHaveText('+-+');
    await expect(body.locator('input')).toHaveValue('임시 입력');
    await expect(body).toHaveCSS('overflow', 'visible');
    await toggle.click();
    await expect(log).toHaveText('+-+-');
    await retain.click();
    await expect(body.locator('input')).toHaveCount(0);
    await retain.click();
    await expect(body).toHaveCSS('display', 'none');
    expect(await gap()).toBe(initial);
    await expect(log).toHaveText('+-+-');
  });

  test(platform + ': 닫는 중 내용 크기가 계속 바뀌어도 닫기를 한 번만 완료한다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openFixture(page, platform, '', 'blocks');
    const toggle = page.getByText('Toggle', { exact: true }), log = page.getByTestId('log');
    await toggle.click();
    await expect(log).toHaveText('+');
    // 본문을 제거할 때까지 매 프레임 크기를 바꾼다. 전환이 재시작되면 완료할 수 없다.
    const removed = await toggle.evaluate(async button => {
      const content = document.querySelector<HTMLElement>('#body input')!.parentElement!;
      button.click();
      const start = performance.now();
      for (let i = 0; content.isConnected && performance.now() - start < 2000; i++) {
        await new Promise(requestAnimationFrame);
        content.style.height = (i % 2 ? 160 : 64) + 'px';
      }
      return !content.isConnected;
    });
    expect(removed).toBe(true);
    await expect(log).toHaveText('+-');
  });

  test(platform + ': 본문의 위아래 여백까지 한 번에 펼친다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openFixture(page, platform, '', 'blocks-long');
    const body = page.locator('#margin');
    await expect.poll(async () => (await body.boundingBox())?.height).toBe(72);
    await page.getByText('Margin', { exact: true }).click();
    await expect(body).toBeHidden();
    const largestStep = await page.getByText('Margin', { exact: true }).evaluate(async button => {
      button.click();
      const start = performance.now();
      let previous = 0, last = 0;
      // 전환 끝부분의 변화만 본다. 여백이 빠지면 마지막에 32px이 한꺼번에 늘어난다.
      while (performance.now() - start < 600) {
        await new Promise(requestAnimationFrame);
        const height = document.querySelector('#margin')!.getBoundingClientRect().height;
        if (previous > 36) last = Math.max(last, height - previous);
        previous = height;
      }
      return { last, height: previous };
    });
    expect(largestStep.height).toBe(72);
    expect(largestStep.last).toBeLessThan(28);
  });

  test(platform + ': 안쪽 본문을 펼치고 접는 동안 바깥 높이가 내용을 따른다', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openFixture(page, platform, '', 'blocks-long');
    const outer = page.locator('#outer');
    await expect.poll(async () => (await outer.boundingBox())?.height).toBe(40);
    for (const end of [240, 40]) {
      const cut = await page.getByText('Inner', { exact: true }).evaluate(async button => {
        button.click();
        const start = performance.now();
        let most = 0;
        while (performance.now() - start < 500) {
          await new Promise(requestAnimationFrame);
          const box = document.querySelector('#outer')!, content = box.firstElementChild!;
          most = Math.max(most, Math.abs(content.getBoundingClientRect().height - box.getBoundingClientRect().height));
        }
        return most;
      });
      expect(cut).toBeLessThan(1);
      expect((await outer.boundingBox())!.height).toBe(end);
    }
  });
}
