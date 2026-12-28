import { test, expect } from "@playwright/test";

test("projects use the page scroll and a compact grid", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByRole("region", { name: "Browse all projects" });
  await expect(grid).toBeVisible();
  expect(await grid.evaluate(element => getComputedStyle(element).overflowY)).toBe("visible");
  const first = page.locator("#project-readhelp");
  const second = page.locator("#project-ab-analyze");
  expect(await grid.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(" ").length)).toBe(3);
  expect(await first.evaluate(element => getComputedStyle(element).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  await expect(first.locator("img")).toHaveAttribute("alt", /ReadHelp/);
  expect((await first.boundingBox())!.width).toBeCloseTo((await second.boundingBox())!.width, 0);
  await page.locator("#project-prepify").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.locator("#project-prepify .project-row__toggle").click();
  await expect(page.getByRole("region", { name: "Prepify showcase" })).toBeVisible();
});

test("desktop: all projects open, close, retain links and keyboard focus", async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: ".impeccable/review/dark/desktop.png" });
  await expect(page.locator(".project-row")).toHaveCount(18);
  const rows = page.locator(".project-row");
  for (let index = 0; index < 18; index++) {
    const row = rows.nth(index);
    const toggle = row.locator(".project-row__toggle");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const showcase = page.locator("#project-showcase");
    await expect(showcase.locator("h3")).toBeFocused();
    await expect(showcase.locator(".project-row__summary")).toBeVisible();
    await expect(row.locator(".project-row__cta")).toHaveAttribute("href", /^https:/);
    await expect(showcase.locator("h3")).toBeInViewport();
    await expect(showcase.locator(".project-row__summary")).toBeInViewport();
    await page.waitForTimeout(1000);
    if (index === 0 || index === 2) {
      await showcase.screenshot({ path: `.impeccable/review/dark/expanded-${index}.png` });
    }
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await page.waitForTimeout(100);
  }
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("transitions support interruption and live demos load only on request", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  const first = page.locator("#project-readhelp");
  await first.locator("button.project-row__toggle").evaluate(element => {
    const button = element as HTMLButtonElement;
    button.click(); button.click(); button.click();
  });
  await page.waitForTimeout(1100);
  await expect(first).toHaveAttribute("data-open", "true");
  await expect(page.locator("iframe")).toHaveCount(0);
  const showcase = page.locator("#project-showcase");
  await showcase.getByRole("button", { name: "Use live demo" }).click();
  await expect(showcase.locator("iframe")).toHaveAttribute("src", /readhelp\/\?demo=1/);
  await showcase.getByRole("button", { name: "Show screenshot" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  const second = page.locator("#project-ab-analyze");
  await second.locator(".project-row__toggle").click();
  await page.waitForTimeout(1100);
  await expect(first).toHaveAttribute("data-open", "false");
  await expect(second).toHaveAttribute("data-open", "true");
  await expect(page.locator('[data-open="true"]')).toHaveCount(1);
});

test("touch: compact and expanded layouts remain usable at 390px", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto("http://localhost:4174");
  await page.waitForTimeout(1800);
  await page.screenshot({ path: ".impeccable/review/dark/mobile.png" });
  const first = page.locator("#project-readhelp");
  await first.locator(".project-row__toggle").tap();
  await page.waitForTimeout(1100);
  const showcase = page.locator("#project-showcase");
  await expect(showcase.locator("h3")).toBeInViewport();
  await showcase.screenshot({ path: ".impeccable/review/dark/mobile-expanded.png" });
  await expect(showcase.locator(".project-row__summary")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await showcase.getByRole("button", { name: "Close showcase", exact: true }).tap();
  await expect(first).toHaveAttribute("data-open", "false");
  await context.close();
});

test("reduced motion: static field, no scroll engine, complete showcase content", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("http://localhost:4174");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  await expect(page.locator(".living-field")).toHaveAttribute("data-ready", "false");
  await expect(page.locator(".living-field__canvas")).toBeHidden();
  expect(await page.locator("html").getAttribute("class") ?? "").not.toContain("lenis");
  await page.locator("#project-readhelp .project-row__toggle").click();
  await expect(page.locator("#project-showcase .project-row__summary")).toBeVisible();
  await page.locator("#project-showcase").screenshot({ path: ".impeccable/review/dark/reduced-expanded.png" });
  await context.close();
});

test("without JavaScript: every project description and destination remains usable", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:4174");
  await expect(page.locator(".project-row__summary:visible")).toHaveCount(18);
  await expect(page.locator(".project-row__cta")).toHaveCount(18);
  await expect(page.locator(".project-row__source")).toHaveCount(4);
  await context.close();
});

test("living background moves at rest and can be paused", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".living-field")).toHaveAttribute("data-ready", "true");
  await page.waitForTimeout(1600);
  const canvas = page.locator(".living-field__canvas");
  const before = await canvas.screenshot();
  await page.waitForTimeout(700);
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  await page.getByRole("button", { name: "Pause background" }).click();
  await expect(page.getByRole("button", { name: "Resume background" })).toHaveAttribute("aria-pressed", "true");
  const paused = await canvas.screenshot();
  await page.waitForTimeout(500);
  expect((await canvas.screenshot()).equals(paused)).toBe(true);
});

test("closing a showcase restores focus to the project", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator("#project-partycam .project-row__toggle");
  await toggle.click();
  await expect(page.locator("#project-showcase")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(page.locator("#project-showcase")).toBeHidden();
});

 test("selecting a project during wheel scrolling brings its insights to the top", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 2600);
  await page.waitForTimeout(120);
  await page.locator("#project-prepify .project-row__toggle").evaluate(element => (element as HTMLButtonElement).click());
  await expect(page.locator("#project-showcase h3")).toHaveText("Prepify");
  await expect.poll(async () => Math.round((await page.locator("#project-showcase").boundingBox())!.y)).toBe(24);
  await expect(page.locator("#project-showcase .project-row__summary")).toBeInViewport();
  await page.waitForTimeout(600);
  expect(Math.round((await page.locator("#project-showcase").boundingBox())!.y)).toBe(24);
});

test("city canvas fills desktop and portrait viewports", async ({ page }) => {
  await page.goto("/");
  for(const size of [{width:1440,height:900},{width:390,height:844}]) {
    await page.setViewportSize(size);
    const city=page.locator(".city-scene");
    await expect(city).toBeVisible();
    const bounds=await city.boundingBox();
    expect(bounds).toEqual({x:0,y:0,...size});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test("the rendered city stops moving when background is paused", async ({ page }) => {
  await page.goto("/");
  const city=page.locator(".city-scene");
  await expect(city).toHaveAttribute("data-ready","true");
  // Let the initial petal-layer fade finish before comparing composited pixels.
  await page.waitForTimeout(1600);
  await page.getByRole("button",{name:"Pause background"}).click();
  await page.waitForTimeout(150);
  const first=await city.screenshot();
  await page.waitForTimeout(350);
  expect((await city.screenshot()).equals(first)).toBe(true);
});
