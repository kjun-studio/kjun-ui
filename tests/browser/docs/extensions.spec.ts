import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { presetConfig } from "../../../shared/example-registry";
// @ts-ignore Node-only packed consumer compiler.
import { prepareExample, compileEntries } from "../../../scripts/example-consumers.mjs";
const platforms = ["vue3", "react", "native"] as const;
async function configure(page: Page, name: string, settings: Record<string, any> = {}, values: Record<string, any> = {}, revision = 1) {
  const config = presetConfig(name);
  await page.evaluate(({ settings, values, revision }) => {
    (window as any).extensionEvents = [];
    window.postMessage({ type: "kjun:catalog-configure", config: { settings, values, reset: revision, revision } }, location.origin);
  }, { settings: { ...config.settings, ...settings }, values, revision });
  await expect.poll(() => page.evaluate(() => (window as any).extensionSnapshot?.revision)).toBe(revision);
}
async function visit(page: Page, platform: string, name: string, settings = {}, values = {}) {
  await page.addInitScript(() => {
    (window as any).extensionEvents = [];
    window.addEventListener("message", event => {
      if (event.data?.type === "kjun:catalog-snapshot") (window as any).extensionSnapshot = event.data;
      if (event.data?.type === "kjun:catalog-event") (window as any).extensionEvents.push(event.data.event);
    });
  });
  await page.goto(`/previews/catalog-${platform}.html?component=${name}`);
  await expect.poll(() => page.evaluate(() => !!(window as any).extensionSnapshot)).toBe(true);
  await configure(page, name, settings, values);
}
async function snapshot(page: Page) { return page.evaluate(() => (window as any).extensionSnapshot); }
async function replay(page: Page, platform: string, name: string, mode: 'full' | 'usage' = 'full') {
  const state: any = await page.evaluate(() => new Promise(resolve => {
    const receive = (event: MessageEvent) => {
      if (event.data?.type !== "kjun:catalog-copy-result" || event.data.requestId !== "extensions-copy") return;
      window.removeEventListener("message", receive); resolve(event.data.snapshot);
    };
    window.addEventListener("message", receive);
    window.postMessage({ type: "kjun:catalog-copy", requestId: "extensions-copy" }, location.origin);
  }));
  const id = name + "-extensions-copy";
  const entry = await prepareExample(platform, name, "extensions-copy", state.settings, state.values, 'default', undefined, mode);
  await compileEntries(platform, { [id]: entry });
  await page.route("**/previews/export-checks/**", async route => {
    const path = new URL(route.request().url()).pathname.split("/export-checks/")[1];
    await route.fulfill({ body: await readFile("artifacts/export-checks/" + path), contentType: path.endsWith(".html") ? "text/html" : path.endsWith(".js") ? "application/javascript" : "text/css" });
  });
  await page.goto(`/previews/export-checks/${platform}/${id}.html`);
}
// Time segments are spinbutton inputs on the web and buttons on Native; digits typed on one pick its value.
const timeSegment = (page: Page, label: string) => page.getByRole("spinbutton", { name: label, exact: true }).or(page.getByRole("button", { name: label, exact: true }));
async function chooseTime(page: Page, label: string, option: string) {
  await timeSegment(page, label).focus();
  await page.keyboard.type(option);
}
for (const platform of platforms) {
  test(`${platform} Pressable distinguishes a hold from a tap in preview and copied usage`, async ({ page }) => {
    await visit(page, platform, "KjunPressable");
    for (const copy of [false, true]) {
      if (copy) await replay(page, platform, "KjunPressable", "usage");
      const tile = page.getByRole("button", { name: "추억 지도에서 보기" });
      await tile.click({ delay: 650 });
      await expect(page.getByText("지도 미리보기", { exact: true })).toBeVisible();
      await tile.click();
      await expect(page.getByText("지도 열기", { exact: true })).toBeVisible();
    }
  });
  for (const mode of ['full', 'usage'] as const) test(`${platform} list leading size and icon background controls survive ${mode} copied code`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, platform, "KjunListRow", { leadingSize: "xs", iconBackground: true, iconColor: true });
    const notificationIcon = () => page.getByRole('listitem').filter({ has: page.getByText('알림 받기', { exact: true }) }).locator('svg').first();
    // Native's icon has its own animation wrapper inside the background.
    const notificationBackground = () => platform === 'native' ? notificationIcon().locator('..').locator('..') : notificationIcon().locator('..');
    let revision = 1;
    for (const [size, diameter, glyph] of [['xs', 24, 16], ['sm', 32, 20], ['md', 40, 24], ['lg', 56, 28]] as const) {
      await configure(page, "KjunListRow", { leadingSize: size, iconBackground: true, iconColor: true }, {}, ++revision);
      await expect.poll(async () => (await notificationIcon().boundingBox())?.width).toBe(glyph);
      expect((await notificationBackground().boundingBox())?.width).toBe(diameter);
    }
    const decoration = async () => ({
      color: await notificationIcon().evaluate(el => getComputedStyle(el).stroke),
      background: await notificationBackground().evaluate(el => getComputedStyle(el).backgroundColor),
    });
    const expectedDecoration = await decoration();
    expect(expectedDecoration.background).not.toBe('rgba(0, 0, 0, 0)');
    await replay(page, platform, "KjunListRow", mode);
    expect((await notificationIcon().boundingBox())?.width).toBe(28);
    expect((await notificationBackground().boundingBox())?.width).toBe(56);
    expect(await decoration()).toEqual(expectedDecoration);
  });
  test(`${platform} 거래 예제는 긴 급여 제목을 한 줄로 줄여 날짜와 잔액을 정렬한다`, async ({ page }) => {
    await visit(page, platform, "KjunListRow", { transactions: true, long: true });
    const title = page.getByText("3월 급여 (주식회사 한빛테크 정기 지급)", { exact: true });
    const row = page.getByRole("listitem").filter({ has: title });
    const check = async (width: number) => {
      await page.setViewportSize({ width: width + 48, height: 800 });
      await expect(title).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const bounds = await row.boundingBox();
      expect(bounds?.width).toBe(width);
      expect(await page.getByRole("listitem").evaluateAll(rows => rows.map(item => item.getBoundingClientRect().height))).toEqual([72, 72, 72]);
      expect((await title.boundingBox())?.height).toBe(20);
      const date = await row.getByText("3월 10일", { exact: true }).boundingBox();
      const balance = await row.getByText("잔액 3,205,400원", { exact: true }).boundingBox();
      expect(Math.abs(date!.y - balance!.y)).toBeLessThan(1);
    };
    await check(376);
    await check(320);
    await replay(page, platform, "KjunListRow", "usage");
    await check(376);
    await check(320);
  });
  test(`${platform} 목록 그룹 기본 예제에서 알림 전환`, async ({ page }) => {
    await visit(page, platform, "KjunListGroup");
    await replay(page, platform, "KjunListGroup", "usage");
    const toggle = page.getByRole("switch", { name: "푸시 알림" });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
  });
  test(`${platform} generic rows isolate secondary actions and preserve consumer selection`, async ({ page }) => {
    await visit(page, platform, "KjunListRow");
    await page.getByRole("button", { name: "공유", exact: true }).click();
    await expect.poll(async () => (await snapshot(page)).values.message).toBe("프로필 공유");
    const events = await page.evaluate(() => (window as any).extensionEvents);
    expect(events.some((e: any) => e.name.startsWith("KjunListRow."))).toBe(false);
    await page.getByRole("button", { name: /프로필 설정/ }).click();
    await expect.poll(async () => (await snapshot(page)).values.message).toBe("프로필 설정 열기");
    if (platform === "native") await page.getByRole("switch").click();
    else { await page.getByRole("switch").focus(); await page.getByRole("switch").press("Space"); }
    await expect.poll(async () => (await snapshot(page)).values.notifications).toBe(false);
    await replay(page, platform, "KjunListRow");
    await expect(page.getByRole("switch")).not.toBeChecked();
  });
  test(`${platform} decimal quantity commits, cancels, validates and replays current values`, async ({ page }) => {
    await visit(page, platform, "KjunQuantityStepper", { decimal: true, negative: true });
    const field = page.getByRole("spinbutton", { name: "주문 수량", exact: true });
    await field.fill("-1.005"); await field.press("Enter");
    await expect(field).toHaveValue("-1.01");
    await page.getByRole("button", { name: "수량 늘리기" }).click();
    await expect(field).toHaveValue("-0.91");
    await field.fill("2.345"); await field.press("Escape");
    await expect(field).toHaveValue("-0.91");
    await field.fill("1e2"); await field.press("Tab");
    await expect(field).toHaveValue("-0.91");
    await expect.poll(async () => (await snapshot(page)).values.message).toBe("잘못된 수량: 1e2");
    {
      await field.fill("2.345"); await field.dispatchEvent("compositionstart"); await field.press("Enter");
      await expect(field).toHaveValue("2.345");
      await field.dispatchEvent("compositionend"); await field.press("Enter");
      await expect(field).toHaveValue("2.35");
    }
    await replay(page, platform, "KjunQuantityStepper");
    await expect(page.getByRole("spinbutton")).toHaveValue("2.35");
  });
  test(`${platform} range hands keep order and support decimal keyboard steps`, async ({ page }) => {
    await visit(page, platform, "KjunRangeSlider", { decimal: true });
    const first = page.getByRole("slider", { name: "시작 값" }), last = page.getByRole("slider", { name: "끝 값" });
    await first.focus(); await first.press("ArrowRight");
    await expect.poll(async () => (await snapshot(page)).values.range).toEqual([.3, .8]);
    await first.press("End");
    await expect.poll(async () => (await snapshot(page)).values.range).toEqual([.8, .8]);
    await last.focus(); await last.press("Home");
    expect((await snapshot(page)).values.range).toEqual([.8, .8]);
    await first.focus(); await first.press("Home");
    await expect.poll(async () => (await snapshot(page)).values.range).toEqual([0, .8]);
    await replay(page, platform, "KjunRangeSlider");
    await expect.poll(() => page.getByRole("slider", { name: "시작 값" }).evaluate((el: any) => el.getAttribute("aria-valuenow") ?? el.value)).toBe("0");
    await expect.poll(() => page.getByRole("slider", { name: "끝 값" }).evaluate((el: any) => el.getAttribute("aria-valuenow") ?? el.value)).toBe("0.8");
  });
  test(`${platform} slider pointer changes and commits separately from keyboard steps`, async ({ page }) => {
    await visit(page, platform, "KjunSlider");
    const thumb = page.getByRole("slider");
    const track = platform === "native" ? thumb.locator("..") : page.locator(".kjun-slider-track");
    const box = (await track.boundingBox())!;
    await page.mouse.click(box.x + box.width * .75, box.y + box.height / 2);
    await expect.poll(async () => (await snapshot(page)).values.slider).toBeGreaterThan(60);
    await expect.poll(async () => (await snapshot(page)).values.message).toMatch(/^확정: /);
    const handle = platform === "native" ? (await thumb.boundingBox())! : (await page.locator(".kjun-slider-thumb").boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down(); await page.mouse.move(box.x + box.width * .15, box.y + box.height / 2, { steps: 12 }); await page.mouse.up();
    await expect.poll(async () => (await snapshot(page)).values.slider).toBeLessThan(30);
    await thumb.focus(); await thumb.press("Home"); await thumb.press("PageUp");
    await expect.poll(async () => (await snapshot(page)).values.slider).toBe(10);
    await visit(page, platform, "KjunRangeSlider");
    await page.getByRole("slider", { name: "시작 값" }).focus(); await page.keyboard.press("Tab");
    await expect(page.getByRole("slider", { name: "끝 값" })).toBeFocused();
  });
  test(`${platform} time selection produces complete bounded seconds and clears`, async ({ page }) => {
    await visit(page, platform, "KjunTimePicker", { precision: "second", bounded: true });
    await chooseTime(page, "알림 시각 시", "09");
    await expect.poll(async () => (await snapshot(page)).values.time).toBe("09:30:15");
    await chooseTime(page, "알림 시각 분", "31");
    await chooseTime(page, "알림 시각 초", "20");
    await expect.poll(async () => (await snapshot(page)).values.time).toBe("09:31:20");
    await replay(page, platform, "KjunTimePicker");
    await expect.poll(() => timeSegment(page, "알림 시각 초").evaluate(el => el instanceof HTMLInputElement ? el.value : el.textContent)).toContain("20");
    await page.getByRole("button", { name: "알림 시각 지우기" }).click();
    await expect(page.getByRole("button", { name: "알림 시각 지우기" })).toHaveCount(0);
  });
  test(`${platform} image fallback, address changes, avatars and consumer chip removal work`, async ({ page }) => {
    await visit(page, platform, "KjunImage", { imageState: "실패" });
    await expect(page.getByText("이미지를 불러올 수 없습니다", { exact: true })).toBeVisible();
    await expect(page.getByRole("img", { name: "산과 하늘을 표현한 프로젝트 표지" })).toBeVisible();
    await configure(page, "KjunImage", { imageState: "로딩" }, {}, 2);
    await expect(page.getByText("이미지 주소를 준비합니다", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "로컬 이미지 준비 · 2초" }).click();
    await expect.poll(async () => (await snapshot(page)).values.message).toBe("이미지 로드 완료");
    await configure(page, "KjunImage", {}, {}, 3);
    await expect.poll(async () => (await snapshot(page)).values.message).toBe("이미지 로드 완료");
    await page.getByRole("button", { name: "이미지 주소 변경" }).click();
    await expect.poll(async () => (await snapshot(page)).values.imageVersion).toBe(1);
    await visit(page, platform, "KjunAvatar");
    await expect(page.getByRole("img", { name: "김하늘" })).toBeVisible();
    await visit(page, platform, "KjunChip");
    await page.getByRole("button", { name: "프로젝트 삭제" }).click();
    await expect(page.getByRole("button", { name: "태그 복원" })).toBeVisible();
    await replay(page, platform, "KjunChip");
    await expect(page.getByRole("button", { name: "태그 복원" })).toBeVisible();
  });
  test(`${platform} application recipes handle narrow width, safe insets, keyboard and bottom content`, async ({ page }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await visit(page, platform, "GuideAppScreen", { content: "긴 콘텐츠", safeAreaTop: 24, safeAreaBottom: 34 });
      await expect(page.getByRole("navigation", { name: "주요 탐색" })).toBeVisible();
      await page.getByRole("button", { name: "키보드 상태 전환" }).click();
      await expect(page.getByRole("navigation", { name: "주요 탐색" })).not.toBeVisible();
      await expect(page.getByRole("button", { name: "변경 사항 저장", exact: true })).toBeVisible();
      await page.getByText("마지막 콘텐츠", { exact: true }).scrollIntoViewIfNeeded();
      const end = await page.getByText("마지막 콘텐츠", { exact: true }).boundingBox(), action = await page.getByRole("button", { name: "변경 사항 저장", exact: true }).boundingBox();
      expect(end!.y + end!.height).toBeLessThanOrEqual(action!.y);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    for (const name of ["GuideGenericLists", "GuideInputSettings", "GuideBottomSheet", "GuideThumbnail", "GuideSegmentedSelection", "GuideTransferForm"]) {
      await visit(page, platform, name, { content: "긴 콘텐츠" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name).toBe(true);
      if (name === "GuideBottomSheet") { await page.getByRole("button", { name: "하단 패널 열기" }).click(); await expect(page.getByRole("dialog").last()).toBeVisible(); await page.getByRole("button", { name: "설정 완료" }).click(); await expect(page.getByRole("dialog")).toHaveCount(0); }
    }
  });
}
