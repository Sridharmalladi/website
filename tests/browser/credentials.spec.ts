import { test, expect } from "@playwright/test";

test('opening contains no projects and desktop credentials explain skills', async ({ page }) => {
  await page.goto('/');
  expect((await page.locator('#work').boundingBox())!.y).toBeGreaterThanOrEqual(900);
  await page.getByRole('button', {name:'Certifications', exact:true}).click();
  const credential = page.locator('.credentials__list a').first();
  await credential.focus();
  await expect(page.locator('.credentials__tooltip')).toContainText('OpenAI API');
  await expect(credential).toHaveAttribute('href', /credential.net/);
  await expect(page.locator('.credentials__list li[data-status="Planned"] a')).toHaveCount(0);
});

test('mobile certification tab opens an independently scrolling panel', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  expect((await page.locator('#work').boundingBox())!.y).toBeGreaterThanOrEqual(844);
  await expect(page.locator('.credentials__panel')).toBeHidden();
  await page.getByRole('button',{name:'Certifications',exact:true}).click();
  await expect(page.locator('.credentials__panel')).toBeVisible();
  expect(await page.locator('.credentials__panel').evaluate(e=>e.scrollHeight>e.clientHeight)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.locator('.credentials__panel')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('mobile utilities rest clear of content and overlays open inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.motion-control')).toBeVisible();
  const hero = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return {
      controlsBottom: Math.max(box('.credentials__tab').bottom, box('.motion-control').bottom),
      copyTop: box('.introduction__copy').top,
      scrollTop: box('.introduction__scroll').top,
    };
  });
  expect(hero.controlsBottom).toBeLessThanOrEqual(hero.copyTop);
  expect(hero.controlsBottom).toBeLessThanOrEqual(hero.scrollTop);

  await page.locator('.email-menu__trigger').click();
  const menu = (await page.locator('.email-menu__dropdown').boundingBox())!;
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(390);
  expect(menu.y).toBeGreaterThanOrEqual(0);
  expect(menu.y + menu.height).toBeLessThanOrEqual(844);
  await page.mouse.click(8, 300);

  await page.getByRole('button', { name: 'Certifications', exact: true }).click();
  const panel = (await page.locator('.credentials__panel').boundingBox())!;
  expect(panel.x).toBeGreaterThanOrEqual(0);
  expect(panel.x + panel.width).toBeLessThanOrEqual(390);
  expect(panel.y).toBeGreaterThanOrEqual(0);
  expect(panel.y + panel.height).toBeLessThanOrEqual(844);
  await page.mouse.click(8, 8);
  await expect(page.locator('.credentials__panel')).toBeHidden();

  await page.evaluate(() => window.scrollTo({ top: document.querySelector('#work')!.getBoundingClientRect().top + window.scrollY, behavior: 'instant' }));
  expect(await page.locator('.credentials__tab').evaluate(element => element.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
});
