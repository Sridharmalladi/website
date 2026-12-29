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

test("project context is available in each row without a details dialog", () => {
  assert.match(html, /class="project-row__summary(?: [^"]*)?"/);
  assert.doesNotMatch(html, /<dialog/);
  assert.doesNotMatch(html, />Details<\/button>/);
  assert.match(css, /project-row__summary/);
});

test("every project shows its primary action without requiring hover", () => {
  const cards = html.match(/<article class="project-row"[^>]*>.*?<\/article>/gs) ?? [];

  assert.ok(cards.length > 0, "project cards should be present");
  for (const card of cards) {
    assert.match(card, /class="project-row__cta"/);
  }
  assert.match(css, /project-row__cta/);
});

test("Focado offers the released DMG as its primary action", () => {
  assert.match(
    html,
    /href="https:\/\/github\.com\/Sridharmalladi\/focado\/releases\/latest\/download\/Focado\.dmg"[^>]*>Download</s,
  );
  assert.match(html, /href="https:\/\/github\.com\/Sridharmalladi\/focado"[^>]*>Source code/);
});

test("ReadHelp opens its hosted demo without exposing the private repository", () => {
  const titleIndex = html.indexOf('id="project-readhelp"');
  assert.notEqual(titleIndex, -1, "ReadHelp card should be present");

  const articleStart = html.lastIndexOf("<article", titleIndex);
  const articleEnd = html.indexOf("</article>", titleIndex);
  const card = html.slice(articleStart, articleEnd + "</article>".length);

  assert.match(card, /href="https:\/\/sridharmalladi\.online\/readhelp\/\?demo=1"/);
  assert.match(card, />Demo</);
  assert.doesNotMatch(card, /github\.com\/Sridharmalladi\/readhelp/);
});

test("HTA and AI Eval lead the project collection", () => {
  const firstCard = html.match(/<article class="project-row"[^>]*>.*?<\/article>/s)?.[0];

  assert.match(firstCard ?? "", />HTA/);
  const cards = html.match(/<article class="project-row"[^>]*>.*?<\/article>/gs) ?? [];
  assert.match(cards[1], />AI Eval</);
});

test("Experiment Verdict links to the hosted interactive demo", () => {
  const titleIndex = html.indexOf(">Experiment Verdict<");
  assert.notEqual(titleIndex, -1, "Experiment Verdict card should be present");

  const articleStart = html.lastIndexOf("<article", titleIndex);
  const articleEnd = html.indexOf("</article>", titleIndex);
  const card = html.slice(articleStart, articleEnd + "</article>".length);

  assert.match(card, /href="https:\/\/sridharmalladi\.online\/ab-analyze\/"/);
  assert.match(card, />Demo</);
});

test("ATS links to its public source and reports the measured shortlist result", () => {
  const titleIndex = html.indexOf(">ATS<");
  assert.notEqual(titleIndex, -1, "ATS card should be present");
  const articleStart = html.lastIndexOf("<article", titleIndex);
  const articleEnd = html.indexOf("</article>", titleIndex);
  const card = html.slice(articleStart, articleEnd + "</article>".length);
  assert.match(card, /href="https:\/\/github\.com\/Sridharmalladi\/ats"/);
  assert.match(card, /10,003-resume run/);
  assert.match(card, /ranking checks kept a known target #1 from 10 to 20,000 records/);
  assert.match(card, /src="\/shots\/ats\.svg"/);
});

test("HungerHeal does not advertise a sleeping deployment as live", () => {
  const titleIndex = html.indexOf(">HungerHeal<");
  assert.notEqual(titleIndex, -1, "HungerHeal card should be present");

  const articleStart = html.lastIndexOf("<article", titleIndex);
  const articleEnd = html.indexOf("</article>", titleIndex);
  const card = html.slice(articleStart, articleEnd + "</article>".length);

  assert.match(card, /href="https:\/\/github\.com\/Sridharmalladi\/healhunger"/);
  assert.match(card, /View source/);
  assert.doesNotMatch(card, /project-row__live/);
  assert.doesNotMatch(card, /healhunger\.streamlit\.app/);
});
