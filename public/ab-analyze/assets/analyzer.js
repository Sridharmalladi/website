function parseLine(line) {
  const values = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else {
      value += character;
    }
  }
  values.push(value.trim());
  return values;
}

export function parseCsv(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim());
  if (lines.length < 2) throw new Error("CSV needs a header and at least one data row.");
  const headers = parseLine(lines[0]);
  return lines.slice(1).map((line, rowIndex) => {
    const values = parseLine(line);
    if (values.length !== headers.length) throw new Error(`CSV row ${rowIndex + 2} has the wrong number of columns.`);
    return Object.fromEntries(headers.map((header, index) => [header, values[index]]));
  });
}

function erf(value) {
  const sign = value < 0 ? -1 : 1;
  const x = Math.abs(value);
  const t = 1 / (1 + 0.3275911 * x);
  const polynomial = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return sign * (1 - polynomial * Math.exp(-x * x));
}

function normalCdf(value) {
  return 0.5 * (1 + erf(value / Math.sqrt(2)));
}

function metric(controlEvents, controlN, treatmentEvents, treatmentN) {
  const controlRate = controlEvents / controlN;
  const treatmentRate = treatmentEvents / treatmentN;
  const lift = treatmentRate - controlRate;
  const pooled = (controlEvents + treatmentEvents) / (controlN + treatmentN);
  const pooledSe = Math.sqrt(pooled * (1 - pooled) * (1 / controlN + 1 / treatmentN));
  const pValue = pooledSe ? 2 * (1 - normalCdf(Math.abs(lift / pooledSe))) : 1;
  const se = Math.sqrt(controlRate * (1 - controlRate) / controlN + treatmentRate * (1 - treatmentRate) / treatmentN);
  return {
    control_rate: controlRate,
    treatment_rate: treatmentRate,
    absolute_lift: lift,
    relative_lift: controlRate ? lift / controlRate : null,
    ci_low: lift - 1.959964 * se,
    ci_high: lift + 1.959964 * se,
    p_value: pValue,
    control_n: controlN,
    treatment_n: treatmentN,
  };
}

function validate(assignments, outcomes) {
  const assignmentColumns = ["user_id", "variant", "assigned_at"];
  const outcomeColumns = ["user_id", "date", "primary_event", "guardrail_event"];
  for (const column of assignmentColumns) if (!(column in (assignments[0] || {}))) throw new Error(`Assignments CSV is missing ${column}.`);
  for (const column of outcomeColumns) if (!(column in (outcomes[0] || {}))) throw new Error(`Outcomes CSV is missing ${column}.`);
  const ids = new Set();
  for (const row of assignments) {
    if (ids.has(row.user_id)) throw new Error(`Duplicate assignment for ${row.user_id}.`);
    if (!["control", "treatment"].includes(row.variant)) throw new Error("Variants must be control or treatment.");
    ids.add(row.user_id);
  }
  if (!assignments.some(row => row.variant === "control") || !assignments.some(row => row.variant === "treatment")) throw new Error("Both variants are required.");
  for (const row of outcomes) {
    if (!["0", "1", 0, 1].includes(row.primary_event) || !["0", "1", 0, 1].includes(row.guardrail_event)) throw new Error("Outcome metrics must contain only 0 or 1.");
  }
}

export function classifyNovelty(daily) {
  const usable = daily.filter(row => row.eligible_control >= 30 && row.eligible_treatment >= 30);
  if (usable.length < 7) return { status: "INSUFFICIENT", early_lift: null, late_lift: null };
  const average = rows => rows.reduce((sum, row) => sum + row.lift, 0) / rows.length;
  const earlyLift = average(usable.slice(0, 3));
  const lateLift = average(usable.slice(-3));
  return {
    status: earlyLift > 0 && lateLift < earlyLift * 0.5 ? "POSSIBLE_DECAY" : "STABLE",
    early_lift: earlyLift,
    late_lift: lateLift,
  };
}

function dailyLift(assignments, outcomes, maxDays) {
  const assignmentById = new Map(assignments.map(row => [row.user_id, row]));
  const prepared = outcomes.flatMap(row => {
    const assignment = assignmentById.get(row.user_id);
    if (!assignment) return [];
    const day = Math.round((new Date(`${row.date}T00:00:00Z`) - new Date(`${assignment.assigned_at.slice(0, 10)}T00:00:00Z`)) / 86400000);
    return day >= 0 && day <= maxDays ? [{ ...row, variant: assignment.variant, day }] : [];
  });
  const lastDay = new Map();
  for (const row of prepared) lastDay.set(row.user_id, Math.max(lastDay.get(row.user_id) ?? -1, row.day));
  const finalDay = Math.min(maxDays, Math.max(...lastDay.values()));
  const rows = [];
  for (let day = 0; day <= finalDay; day += 1) {
    const eligible = assignments.filter(row => (lastDay.get(row.user_id) ?? -1) >= day);
    const converted = new Set(prepared.filter(row => row.day <= day && Number(row.primary_event) === 1).map(row => row.user_id));
    const control = eligible.filter(row => row.variant === "control");
    const treatment = eligible.filter(row => row.variant === "treatment");
    if (!control.length || !treatment.length) continue;
    const estimate = metric(
      control.filter(row => converted.has(row.user_id)).length, control.length,
      treatment.filter(row => converted.has(row.user_id)).length, treatment.length,
    );
    rows.push({ day, lift: estimate.absolute_lift, ci_low: estimate.ci_low, ci_high: estimate.ci_high, eligible_control: control.length, eligible_treatment: treatment.length });
  }
  return rows;
}

export function analyzeRows(assignments, outcomes, options) {
  validate(assignments, outcomes);
  const assignmentById = new Map(assignments.map(row => [row.user_id, row]));
  const userMetrics = new Map();
  for (const row of outcomes) {
    const assignment = assignmentById.get(row.user_id);
    if (!assignment) continue;
    const current = userMetrics.get(row.user_id) || { user_id: row.user_id, variant: assignment.variant, segment: assignment.segment, primary: 0, guardrail: 0 };
    current.primary = Math.max(current.primary, Number(row.primary_event));
    current.guardrail = Math.max(current.guardrail, Number(row.guardrail_event));
    userMetrics.set(row.user_id, current);
  }
  const users = [...userMetrics.values()];
  const control = users.filter(user => user.variant === "control");
  const treatment = users.filter(user => user.variant === "treatment");
  const primary = metric(
    control.reduce((sum, user) => sum + user.primary, 0), control.length,
    treatment.reduce((sum, user) => sum + user.primary, 0), treatment.length,
  );
  primary.status = primary.ci_low > options.practicalLift ? "WIN" : primary.ci_high < 0 ? "LOSS" : "INCONCLUSIVE";
  const guardrail = metric(
    control.reduce((sum, user) => sum + user.guardrail, 0), control.length,
    treatment.reduce((sum, user) => sum + user.guardrail, 0), treatment.length,
  );
  guardrail.status = guardrail.ci_low > options.guardrailMargin ? "FAIL" : guardrail.ci_high <= options.guardrailMargin ? "PASS" : "INCONCLUSIVE";
  const assignedControl = assignments.filter(row => row.variant === "control").length;
  const assignedTreatment = assignments.length - assignedControl;
  const expectedControl = assignments.length * (1 - options.expectedTreatmentShare);
  const expectedTreatment = assignments.length * options.expectedTreatmentShare;
  const chiSquare = (assignedControl - expectedControl) ** 2 / expectedControl + (assignedTreatment - expectedTreatment) ** 2 / expectedTreatment;
  const srmP = 2 * (1 - normalCdf(Math.sqrt(chiSquare)));
  const srm = { status: srmP < 0.001 ? "FAIL" : "PASS", p_value: srmP, observed: { control: assignedControl, treatment: assignedTreatment } };
  const stopping = { status: assignments.length >= options.plannedSampleSize ? "REACHED" : "NOT_REACHED" };
  const daily = dailyLift(assignments, outcomes, options.maxDays ?? 14);
  const novelty = { ...classifyNovelty(daily), daily };
  const segmentDetails = [];
  if (primary.status !== "WIN" && assignments.some(row => row.segment)) {
    for (const segmentName of new Set(users.map(user => user.segment).filter(Boolean))) {
      const segmentUsers = users.filter(user => user.segment === segmentName);
      const segmentControl = segmentUsers.filter(user => user.variant === "control");
      const segmentTreatment = segmentUsers.filter(user => user.variant === "treatment");
      if (segmentControl.length < 30 || segmentTreatment.length < 30) continue;
      const estimate = metric(
        segmentControl.reduce((sum, user) => sum + user.primary, 0), segmentControl.length,
        segmentTreatment.reduce((sum, user) => sum + user.primary, 0), segmentTreatment.length,
      );
      segmentDetails.push({ segment: segmentName, ...estimate });
    }
  }
  const segment = { status: segmentDetails.some(item => item.ci_low > options.practicalLift) ? "SEGMENT_ONLY" : "NONE", details: segmentDetails };
  let verdict = "INVESTIGATE";
  let reasons = [];
  if (guardrail.status === "FAIL" || primary.status === "LOSS") {
    verdict = "DO_NOT_LAUNCH";
    reasons = [guardrail.status === "FAIL" ? "The guardrail regressed beyond the allowed margin." : "The primary metric is a clear loss."];
  } else if (srm.status === "PASS" && stopping.status === "REACHED" && primary.status === "WIN" && guardrail.status === "PASS" && novelty.status !== "POSSIBLE_DECAY" && segment.status !== "SEGMENT_ONLY") {
    verdict = "LAUNCH";
    reasons = ["The primary interval clears the practical threshold, with valid allocation and a passing guardrail."];
  } else {
    if (srm.status === "FAIL") reasons.push("Traffic allocation failed the SRM check.");
    if (stopping.status !== "REACHED") reasons.push("The planned sample size has not been reached.");
    if (primary.status !== "WIN") reasons.push("The primary interval does not clear the practical threshold.");
    if (guardrail.status !== "PASS") reasons.push("The guardrail result is inconclusive.");
    if (novelty.status === "POSSIBLE_DECAY") reasons.push("The early lift decays on later exposure days.");
    if (segment.status === "SEGMENT_ONLY") reasons.push("The apparent win is limited to an exploratory segment.");
  }
  return {
    srm,
    primary,
    guardrail,
    novelty,
    segment,
    stopping_plan: stopping,
    decision: {
      verdict,
      reasons,
      next_step: verdict === "LAUNCH" ? "Launch with routine monitoring." : "Review the flagged evidence before deciding.",
    },
    metadata: { assigned_users: assignments.length, observed_users: users.length },
  };
}
