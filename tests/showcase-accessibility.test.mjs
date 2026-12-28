import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");

test("all nineteen showcases have named keyboard controls and unique detail regions", () => {
  const controls = [...html.matchAll(/aria-expanded="false" aria-controls="(details-[^"]+)"/g)];
  assert.equal(controls.length, 19);
  assert.equal(new Set(controls.map(match => match[1])).size, 19);
  for (const [, id] of controls) assert.ok(html.includes(`id="${id}"`));
});

test("all project summaries and links remain available before JavaScript runs", () => {
  const articles = html.match(/<article class="project-row"[^>]*>.*?<\/article>/gs) ?? [];
  assert.equal(articles.length, 19);
  for (const article of articles) {
    assert.match(article, /class="project-row__summary detail-item"/);
    assert.match(article, /class="project-row__cta" href="https:/);
    assert.doesNotMatch(article, /<div[^>]+id="details-[^"]+"[^>]+hidden/);
  }
});

test("live previews are opt-in and never load nineteen applications on entry", () => {
  assert.doesNotMatch(html, /<iframe/);
  assert.match(html, /id="project-showcase"[^>]+hidden/);
});
