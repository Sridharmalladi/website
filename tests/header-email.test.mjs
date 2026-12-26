import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const html = readFileSync(new URL("../out/index.html", import.meta.url), "utf8");
const header = html.match(/<header class="[^"]*masthead[^"]*">.*?<\/header>/s)?.[0];

test("the exported header exposes three labeled icon links and the supplied portrait", () => {
  assert.ok(header, "expected the portfolio masthead in the exported page");
  assert.match(header, /href="mailto:sridhar\.malladi05@gmail\.com" aria-label="Email Sridhar Malladi"/);
  assert.equal(header.match(/class="social-icon"/g)?.length, 3);
  assert.match(header, /aria-label="LinkedIn, opens in a new tab"/);
  assert.match(header, /aria-label="GitHub, opens in a new tab"/);
  assert.match(header, /src="\/portrait\.webp"/);
  assert.doesNotMatch(header, /wordmark__mark|wordmark__petal/);
});

test("projects are shown only in the project collection", () => {
  const intro = html.match(/<section class="introduction page-frame".*?<\/section>/s)?.[0];
  assert.ok(intro);
  assert.doesNotMatch(intro, /ReadHelp|hero-preview/);
  assert.match(html, /data-flow="left-to-right"/);
  assert.match(html, /href="\/icon\.png\?/);
});
