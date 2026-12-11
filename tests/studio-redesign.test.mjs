import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("out/index.html", root), "utf8");
const cssDirectory = new URL("out/_next/static/css/", root);
const css = readdirSync(cssDirectory)
  .filter(file => file.endsWith(".css"))
  .map(file => readFileSync(new URL(file, cssDirectory), "utf8"))
  .join("\n");

test("the first viewport has a semantic hero and a static spatial fallback", () => {
  assert.match(html, /<section[^>]+class="[^"]*hero[^"]*"/);
  assert.match(html, /data-spatial-fallback/);
  assert.match(html, /data-spatial-canvas/);
});

test("the project index is an editorial list rather than a card grid", () => {
  const rows = html.match(/<article class="project-row/g) ?? [];

  assert.equal(rows.length, 14);
  assert.doesNotMatch(html, /class="work-grid"/);
  assert.match(css, /\.project-row/);
});

test("the spatial scene and motion have accessible low-cost fallbacks", () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.spatial-field__fallback/);
  assert.match(css, /@media\s*\(hover:\s*none\)/);
});
