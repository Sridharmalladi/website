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

test("the exported spatial fallback mirrors the fourteen-project index", () => {
  const fallback = html.match(/data-spatial-fallback[^>]*>(.*?)<\/div><canvas/s)?.[1] ?? "";
  const planeCount = fallback.match(/<span/g)?.length ?? 0;

  assert.equal(planeCount, 14);
  assert.match(css, /spatial-field__fallback/);
});

test("WebGL motion stops when reduced motion is requested", () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /spatial-field__canvas\{display:none\}/);
});
