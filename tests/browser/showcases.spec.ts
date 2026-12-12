import { test, expect } from "@playwright/test";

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
    await expect(row.locator(".project-row__summary")).toBeVisible();
    await expect(row.locator(".project-row__cta")).toHaveAttribute("href", /^https:/);
    await page.waitForTimeout(1000);
    if (index === 0 || index === 2) {
      await row.scrollIntoViewIfNeeded();
      await row.screenshot({ path: `.impeccable/review/dark/expanded-${index}.png` });
    }
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    await page.waitForTimeout(900);
  }
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("transitions support interruption and live demos load only on request", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  const first = page.locator("#project-readhelp");
  await first.locator("button.project-row__toggle").click();
  await first.locator("button.project-row__toggle").click();
  await first.locator("button.project-row__toggle").click();
  await page.waitForTimeout(1100);
  await expect(first).toHaveAttribute("data-open", "true");
  await expect(page.locator("iframe")).toHaveCount(0);
  await first.getByRole("button", { name: "Use live demo" }).click();
  await expect(first.locator("iframe")).toHaveAttribute("src", /readhelp\/\?demo=1/);
  await first.getByRole("button", { name: "Show screenshot" }).click();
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
  await first.scrollIntoViewIfNeeded();
  await first.screenshot({ path: ".impeccable/review/dark/mobile-expanded.png" });
  await expect(first.locator(".project-row__summary")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await first.getByRole("button", { name: "Close showcase", exact: true }).tap();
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
  await expect(page.locator("#details-readhelp")).toBeVisible();
  await page.locator("#project-readhelp").screenshot({ path: ".impeccable/review/dark/reduced-expanded.png" });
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

test("neighboring screenshots stay inside their own rows throughout collapse", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".project-index")).toHaveAttribute("data-enhanced", "true");
  await page.locator("#project-readhelp .project-row__toggle").click();
  await page.waitForTimeout(1300);
  const detached = await page.evaluate(async () => {
    const failures: string[] = [];
    document.querySelector<HTMLButtonElement>("#project-readhelp .project-row__toggle")!.click();
    for (let frame = 0; frame < 80; frame++) {
      await new Promise(requestAnimationFrame);
      document.querySelectorAll<HTMLElement>(".project-row:not(#project-readhelp)").forEach(row => {
        const bounds = row.getBoundingClientRect();
        const media = row.querySelector(".project-row__media")!.getBoundingClientRect();
        if (media.top < bounds.top - 2 || media.bottom > bounds.bottom + 2) failures.push(`${row.id} at frame ${frame}`);
      });
    }
    return failures;
  });
  expect(detached).toEqual([]);
});
