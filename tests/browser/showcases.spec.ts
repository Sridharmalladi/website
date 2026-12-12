import { test, expect } from "@playwright/test";

test("project browser keeps a bounded grid below the selected showcase", async ({ page }) => {
  await page.goto("/");
  const grid = page.getByRole("region", { name: "Browse all projects" });
  await expect(grid).toBeVisible();
  expect(await grid.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  const cards = page.locator(".project-row");
  const firstBounds = await cards.nth(0).boundingBox();
  const secondBounds = await cards.nth(1).boundingBox();
  expect(secondBounds!.y).toBeCloseTo(firstBounds!.y, 0);
  expect(secondBounds!.x).toBeGreaterThan(firstBounds!.x);
  await page.locator("#project-readhelp .project-row__toggle").click();
  const showcase = page.getByRole("region", { name: "ReadHelp showcase" });
  await expect(showcase).toBeVisible();
  await expect(showcase.locator(".project-row__summary")).toBeVisible();
  await page.waitForTimeout(900);
  const showcaseBounds = await showcase.boundingBox();
  const gridBounds = await grid.boundingBox();
  expect(gridBounds!.y).toBeGreaterThanOrEqual(showcaseBounds!.y + showcaseBounds!.height);
  expect((await showcase.locator("img").boundingBox())!.width).toBeGreaterThan(firstBounds!.width);
  await grid.evaluate(element => { element.scrollTop = element.scrollHeight; });
  await expect(page.locator("#project-prepify")).toBeInViewport();
  await page.locator("#project-prepify .project-row__toggle").click();
  await expect(page.getByRole("region", { name: "Prepify showcase" })).toBeVisible();
  expect(await grid.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
});

test("desktop: all projects open, close, retain links and keyboard focus", async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: ".impeccable/review/dark/desktop.png" });
  await expect(page.locator(".project-row")).toHaveCount(14);
  const rows = page.locator(".project-row");
  for (let index = 0; index < 14; index++) {
    const row = rows.nth(index);
    const toggle = row.locator(".project-row__toggle");
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const showcase = page.locator("#project-showcase");
    await expect(showcase.locator("h3")).toBeFocused();
    await expect(showcase.locator(".project-row__summary")).toBeVisible();
    await expect(row.locator(".project-row__cta")).toHaveAttribute("href", /^https:/);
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
  await expect(page.locator(".project-row__summary:visible")).toHaveCount(14);
  await expect(page.locator(".project-row__cta")).toHaveCount(14);
  await expect(page.locator(".project-row__source")).toHaveCount(2);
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

test("closing a showcase leaves the scrollable grid and its focus intact", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  const grid = page.locator(".project-grid");
  await grid.evaluate(element => { element.scrollTop = 500; });
  const position = await grid.evaluate(element => element.scrollTop);
  const toggle = page.locator("#project-partycam .project-row__toggle");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  const selectedPosition = await grid.evaluate(element => element.scrollTop);
  expect(selectedPosition).toBeGreaterThanOrEqual(position);
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(page.locator("#project-showcase")).toBeHidden();
  expect(await grid.evaluate(element => element.scrollTop)).toBe(selectedPosition);
  await grid.focus();
  await page.keyboard.press("Home");
  await expect.poll(() => grid.evaluate(element => element.scrollTop)).toBe(0);
});
