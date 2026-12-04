import { analyzeRows, parseCsv } from "./analyzer.js";

let assignments = null;
let outcomes = null;

const byId = id => document.getElementById(id);
const analyzeButton = byId("analyze");
const errorBox = byId("error");

function formatPercent(value, signed = true) {
  if (value === null || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 2, signDisplay: signed ? "always" : "auto" }).format(value);
}

function updateLoadedState(message) {
  byId("file-status").textContent = message;
  analyzeButton.disabled = !(assignments && outcomes);
}

async function readFile(input) {
  const [file] = input.files;
  return file ? parseCsv(await file.text()) : null;
}

byId("assignments-file").addEventListener("change", async event => {
  try {
    assignments = await readFile(event.target);
    updateLoadedState(assignments && outcomes ? `${assignments.length.toLocaleString()} assignments and ${outcomes.length.toLocaleString()} daily rows loaded.` : "Assignments loaded. Add outcomes.");
  } catch (error) { showError(error); }
});

byId("outcomes-file").addEventListener("change", async event => {
  try {
    outcomes = await readFile(event.target);
    updateLoadedState(assignments && outcomes ? `${assignments.length.toLocaleString()} assignments and ${outcomes.length.toLocaleString()} daily rows loaded.` : "Outcomes loaded. Add assignments.");
  } catch (error) { showError(error); }
});

byId("load-scenario").addEventListener("click", async () => {
  const scenario = byId("scenario").value;
  errorBox.hidden = true;
  updateLoadedState("Loading scenario…");
  try {
    const [assignmentResponse, outcomeResponse] = await Promise.all([
      fetch(`sample_data/${scenario}_assignments.csv`),
      fetch(`sample_data/${scenario}_outcomes.csv`),
    ]);
    if (!assignmentResponse.ok || !outcomeResponse.ok) throw new Error("The sample files could not be loaded.");
    assignments = parseCsv(await assignmentResponse.text());
    outcomes = parseCsv(await outcomeResponse.text());
    byId("planned-sample").value = assignments.length;
    updateLoadedState(`${assignments.length.toLocaleString()} assignments and ${outcomes.length.toLocaleString()} daily rows loaded.`);
  } catch (error) { showError(error); }
});

byId("format-button").addEventListener("click", event => {
  const help = byId("format-help");
  help.hidden = !help.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!help.hidden));
});

function showError(error) {
  errorBox.textContent = error.message || String(error);
  errorBox.hidden = false;
}

function setEvidence(name, status, detail) {
  const label = status.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
  const statusNode = byId(`${name}-status`);
  statusNode.textContent = label;
  statusNode.className = status.toLowerCase();
  byId(`${name}-detail`).textContent = detail;
}

function renderChart(daily) {
  const host = byId("lift-chart");
  if (!daily.length) {
    host.textContent = "Not enough exposure-day data to draw the chart.";
    return;
  }
  const width = 720;
  const height = 320;
  const padding = { left: 58, right: 18, top: 20, bottom: 44 };
  const values = daily.flatMap(row => [row.ci_low, row.ci_high, 0]);
  const minY = Math.min(...values);
  const maxY = Math.max(...values);
  const x = day => padding.left + day / Math.max(1, daily.at(-1).day) * (width - padding.left - padding.right);
  const y = value => padding.top + (maxY - value) / Math.max(0.0001, maxY - minY) * (height - padding.top - padding.bottom);
  const line = daily.map((row, index) => `${index ? "L" : "M"}${x(row.day)},${y(row.lift)}`).join(" ");
  const area = [
    ...daily.map((row, index) => `${index ? "L" : "M"}${x(row.day)},${y(row.ci_high)}`),
    ...daily.slice().reverse().map(row => `L${x(row.day)},${y(row.ci_low)}`),
    "Z",
  ].join(" ");
  const ticks = [minY, 0, maxY].map(value => `<g><line x1="${padding.left}" x2="${width - padding.right}" y1="${y(value)}" y2="${y(value)}" stroke="#d9ddd7"/><text x="${padding.left - 8}" y="${y(value) + 4}" text-anchor="end" fill="#59645e" font-size="12">${formatPercent(value, false)}</text></g>`).join("");
  const points = daily.map(row => `<circle cx="${x(row.day)}" cy="${y(row.lift)}" r="4" fill="#165dff"><title>Day ${row.day}: ${formatPercent(row.lift)}</title></circle>`).join("");
  host.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${ticks}<path d="${area}" fill="rgba(22,93,255,.12)"/><path d="${line}" fill="none" stroke="#165dff" stroke-width="3"/>${points}<text x="${width / 2}" y="${height - 8}" text-anchor="middle" fill="#59645e" font-size="13">Days since exposure</text></svg>`;
}

function render(result) {
  const decision = result.decision;
  const verdict = byId("verdict");
  verdict.className = `verdict ${decision.verdict.toLowerCase()}`;
  const title = decision.verdict.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
  verdict.innerHTML = `<h2>${title}</h2><p>${decision.reasons.join(" ")}</p><p><strong>Next:</strong> ${decision.next_step}</p>`;
  setEvidence("srm", result.srm.status, `p = ${result.srm.p_value.toFixed(4)} · ${result.srm.observed.control} / ${result.srm.observed.treatment}`);
  setEvidence("primary", result.primary.status, `${formatPercent(result.primary.absolute_lift)} lift · CI ${formatPercent(result.primary.ci_low)} to ${formatPercent(result.primary.ci_high)}`);
  setEvidence("guardrail", result.guardrail.status, `${formatPercent(result.guardrail.absolute_lift)} change · CI ${formatPercent(result.guardrail.ci_low)} to ${formatPercent(result.guardrail.ci_high)}`);
  setEvidence("stopping", result.stopping_plan.status, `${result.metadata.assigned_users.toLocaleString()} assigned users`);
  setEvidence("novelty", result.novelty.status, result.novelty.status === "POSSIBLE_DECAY" ? "Early lift falls by more than half." : "Early vs. late cumulative lift check.");
  setEvidence("segment", result.segment.status, result.segment.status === "SEGMENT_ONLY" ? "One exploratory segment clears the threshold." : "No segment-only win detected.");
  renderChart(result.novelty.daily);
  byId("results").hidden = false;
  byId("results").scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

analyzeButton.addEventListener("click", () => {
  errorBox.hidden = true;
  try {
    render(analyzeRows(assignments, outcomes, {
      expectedTreatmentShare: Number(byId("expected-share").value),
      practicalLift: Number(byId("minimum-lift").value),
      guardrailMargin: Number(byId("guardrail-margin").value),
      plannedSampleSize: Number(byId("planned-sample").value),
      maxDays: 14,
    }));
  } catch (error) { showError(error); }
});
