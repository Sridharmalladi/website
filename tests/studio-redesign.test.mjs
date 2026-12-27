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

test("the first viewport has a concise introduction and a static living-field fallback", () => {
  assert.match(html, /Data Scientist with 3\+ years of experience building AI tools and machine learning models/);
  assert.doesNotMatch(html, /Things I’ve built|Let’s build something useful|Texas time/);
  assert.match(html, /data-living-fallback/);
  assert.match(html, /data-living-canvas/);
});

test("the project browser preserves all fourteen projects in its grid", () => {
  const rows = html.match(/<article class="project-row/g) ?? [];

  assert.equal(rows.length, 14);
  assert.match(html, /class="project-grid" role="region" aria-label="Browse all projects"/);
  assert.match(css, /\.project-grid/);
});

test("the spatial scene and motion have accessible low-cost fallbacks", () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.living-field__still/);
  assert.match(css, /@media\s*\(hover:\s*none\)/);
});
