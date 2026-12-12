import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Real-time samples complement Impeccable's CSS timeline capture for GSAP's JS timelines.
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [name, width, height] of [["desktop", 1440, 900], ["tablet", 1024, 768], ["mobile", 390, 844]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 760, hasTouch: width < 760 });
    const page = await context.newPage();
    await page.goto("http://localhost:4173");
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.images, image => { image.loading = "eager"; return image.decode().catch(() => {}); }));
      await document.fonts.ready;
    });
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `.impeccable/review/dark/${name}.png` });
    await page.screenshot({ path: `.impeccable/review/dark/${name}-full.png`, fullPage: true });
    await page.locator(".work").scrollIntoViewIfNeeded();
    await page.locator(".project-index").screenshot({ path: `.impeccable/review/dark/${name}-grid.png` });
    await page.locator("#project-readhelp .project-row__toggle").click();
    await page.waitForTimeout(1300);
    await page.locator("#project-showcase").screenshot({ path: `.impeccable/review/dark/${name}-expanded.png` });
    await page.locator(".project-index").screenshot({ path: `.impeccable/review/dark/${name}-browser.png` });
    await context.close();
  }
  for (const reduced of [false, true]) {
    const context = await browser.newContext({ viewport: { width: 1000, height: 760 }, reducedMotion: reduced ? "reduce" : "no-preference" });
    const page = await context.newPage();
    await page.goto("http://localhost:4173");
    await page.waitForTimeout(1600);
    await page.locator(".hero__explore").click();
    await page.waitForTimeout(1600);
    if (!reduced && await page.locator(".motion-control").isVisible()) await page.locator(".motion-control").click();
    for (const direction of ["entry", "exit"]) {
      const directory = `.impeccable/review/motion-js/${reduced ? "reduced" : "normal"}-${direction}`;
      await mkdir(directory, { recursive: true });
      const frames = [];
      const baseline = await page.screenshot();
      await writeFile(`${directory}/frame-00.png`, baseline);
      frames.push({ timeMs: -1, image: "frame-00.png" });
      const start = performance.now();
      await page.locator("#project-readhelp .project-row__toggle").evaluate(element => element.click());
      for (const target of [16, 100, 220, 380, 580, 820, 1100, 1400]) {
        await page.waitForTimeout(Math.max(0, target - (performance.now() - start)));
        const name = `frame-${String(frames.length).padStart(2, "0")}.png`;
        await page.screenshot({ path: `${directory}/${name}` });
        frames.push({ timeMs: Math.round(performance.now() - start), image: name });
      }
      const composites = await Promise.all(frames.map(async (frame, index) => ({ input: await sharp(`${directory}/${frame.image}`).resize(500, 380).toBuffer(), left: index % 3 * 500, top: Math.floor(index / 3) * 380 })));
      await sharp({ create: { width: 1500, height: 1140, channels: 3, background: "#25272c" } }).composite(composites).png().toFile(`${directory}/filmstrip.png`);
      await writeFile(`${directory}/report.json`, JSON.stringify({ reducedMotion: reduced, direction, frames, limitations: ["Real-time browser screenshots, not a frame-rate benchmark. Screenshot overhead can exceed the requested sample interval."] }, null, 2));
      console.log(`${directory}: ${frames.length} frames`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
