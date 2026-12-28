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
