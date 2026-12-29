// The recipes over tables counted by hand; and which acts are counted, and which apart.
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { type Measure, type MeasureOf, measureIn, recipeOf } from "../contract.ts";
import { countedIn } from "../src/behind.ts";

const FIELDS = [
  ...["event", "act", "provision", "covered", "decider", "subject", "subject_class", "relationship"],
  ...["date", "month", "year", "reason_said", "reason"],
];
const tableOf = (more: readonly string[], rows: readonly Readonly<Record<string, string>>[]) => ({
  fields: [...FIELDS, ...more].map((name) => ({
    name,
    type: name === "date" ? ("date" as const) : ("string" as const),
  })),
  rows: rows.map((row, i) => ({
    ...{ event: `e${i + 1}`, act: "permit", provision: "N-1", covered: "yes", decider: "O-1", subject: "P-1" },
    ...{ subject_class: "A", relationship: "none held", date: "2024-03-01", month: "2024-03", year: "2024" },
    ...{ reason_said: "stated", reason: "Hardship." },
    ...row,
  })),
});
const NONE = { reason_said: "none_stated", reason: "" };
const LATER = { date: "2025-02-01", month: "2025-02", year: "2025" };
const granted = { decision_said: "stated", decision: "granted" };
const denied = { ...granted, decision: "denied" };
const USES = tableOf(
  ["decision_said", "decision"],
  [
    granted,
    { ...granted, act: "waiver" },
    { ...denied, ...LATER, reason: "No plan was given." },
    { ...granted, ...LATER, ...NONE, date: "2025-02", subject_class: "B" },
    { ...denied, ...LATER, ...NONE, subject_class: "B" },
    { ...granted, date: "2024/2025", reason_said: "not_looked_for", reason: "", subject_class: "C" },
    { ...granted, decision: "other" },
    { ...denied, decision_said: "reported", reason_said: "reported", reason: "A favor." },
    { decision_said: "not_looked_for", decision: "", reason_said: "", reason: "" },
    { ...granted, covered: "no" },
    { ...granted, covered: "not_told" },
    { ...granted, subject_class: "", reason: "" },
    { ...granted, covered: "ended" },
  ],
);
const DUTY = tableOf(
  ["state"],
  [
    ...["met", "met_late", "overdue", "pending", "discharged", "undetermined"].map((state) => ({ state })),
    { covered: "no", state: "" },
    { covered: "ended", state: "discharged" },
  ],
);

const recipe = (measure: Measure): Recipe => recipeOf(measure) ?? assert.fail("it can't be asked");
/** A measure's share as its parts, `null` for undetermined; and its acts, counted and apart. */
function read(table: typeof USES, by: Measure["by"], measures: MeasureOf, within: Measure["within"] = []) {
  const measure: Measure = { measures, within, by };
  const made = evaluate(recipe(measure), { acts: table as TableInput }, {});
  if (!made.ok || typeof made.result !== "object" || !("numerator" in made.result)) assert.fail("it gives no ratio");
  const { numerator, denominator, value } = made.result;
  const of = [numerator, denominator].map((one) => ("value" in one ? Number(one.value) : null));
  const { all, counted, apart } = countedIn(measure, table);
  assert.equal(counted.length + apart.reduce((sum, one) => sum + one.acts, 0), all, "the lines add up to all");
  const share = "why" in value ? null : of;
  return { share, counted: counted.length, apart: Object.fromEntries(apart.map(({ why, acts }) => [why, acts])) };
}
const UNCOVERED = { not_covered: 1, source_ended: 1, covered_not_told: 1 };

// canon:9pqt3j — What is measured over uses of powers: outcome shares, consistency, change after a norm changed, reasons missing or repeated, waivers
// canon:5bxtm2 — How often like cases ended alike is counted among the acts that have a like
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
test("each measure of uses gives what a count by hand gives, and every act stands in one line, counted or apart", () => {
  const ended = ["denied"];
  assert.deepEqual(read(USES, "decision", { kind: "outcome_share", ended }), {
    share: [2, 8],
    counted: 8,
    apart: { ...UNCOVERED, ending_not_told: 1, decision_reported: 1 },
  });
  assert.deepEqual(read(USES, "decision", { kind: "before_after", ended, day: "2025-01-01" }), {
    share: [2, 3],
    counted: 7,
    apart: { ...UNCOVERED, ending_not_told: 1, decision_reported: 1, day_not_told: 1 },
  });
  assert.deepEqual(read(USES, "decision", { kind: "consistency", alike: ["subject_class"] }), {
    share: [3, 5],
    counted: 5,
    apart: { value_not_told: 1, ...UNCOVERED, ending_not_told: 2, decision_reported: 1, no_like: 1 },
  });
  assert.deepEqual(read(USES, null, { kind: "reasons_missing" }), {
    share: [2, 7],
    counted: 7,
    apart: { ...UNCOVERED, reason_not_looked_for: 1, reason_not_told: 1, reason_reported: 1 },
  });
  assert.deepEqual(read(USES, null, { kind: "reasons_repeated" }), {
    share: [3, 4],
    counted: 4,
    apart: {
      ...UNCOVERED,
      ...{ reason_not_looked_for: 1, reason_not_told: 2, reason_reported: 1, reason_none_stated: 2 },
    },
  });
  assert.deepEqual(read(USES, null, { kind: "waiver_share" }), { share: [1, 10], counted: 10, apart: UNCOVERED });
  const within = [{ column: "subject_class", value: "A" }];
  assert.deepEqual(read(USES, "decision", { kind: "outcome_share", ended }, within), {
    share: [1, 4],
    counted: 4,
    apart: { value_not_told: 1, ...UNCOVERED, ending_not_told: 1, decision_reported: 1 },
  });
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:af60xm — A table of a duty's occurrences gives their states, and never says whether the duty was followed
test("a duty's acts are measured by their states, each other state apart, and where no act has a like nothing is told", () => {
  const apart = { not_covered: 1, source_ended: 1, pending: 1, discharged: 1, undetermined: 1 };
  assert.deepEqual(read(DUTY, "state", { kind: "outcome_share", ended: ["overdue"] }), {
    share: [1, 3],
    counted: 3,
    apart,
  });
  const alone = read(DUTY, "state", { kind: "consistency", alike: ["month"] }, [{ column: "act", value: "waiver" }]);
  assert.deepEqual(alone, { share: null, counted: 0, apart: {} });
  const two = tableOf(
    ["state"],
    ["met", "met"].map((state, i) => ({ state, subject: `P-${i}` })),
  );
  assert.deepEqual(read(two, "state", { kind: "consistency", alike: ["subject"] }), {
    share: null,
    counted: 0,
    apart: { no_like: 2 },
  });
});

// canon:2gfktb — The same recipe over the same inputs gives the same result
test("one measure is one recipe in whatever order it was asked, and a recipe of a member's own is none", () => {
  const asked = (alike: readonly string[], within: readonly string[]): Measure => ({
    measures: { kind: "consistency", alike },
    within: within.map((column) => ({ column, value: "2024" })),
    by: "decision",
  });
  const one = recipe(asked(["act", "subject_class"], ["year", "decider"]));
  assert.deepEqual(recipe(asked(["subject_class", "act"], ["decider", "year"])), one);
  assert.deepEqual(measureIn(one, "consistency"), asked(["act", "subject_class"], ["decider", "year"]));
  assert.equal(measureIn(one, "outcome_share"), null);
  assert.equal(measureIn({ ...one, output: "as_most" }, "consistency"), null);
  for (const kind of [
    "outcome_share",
    "before_after",
    "reasons_missing",
    "reasons_repeated",
    "waiver_share",
  ] as const) {
    const ended = ["denied", "granted_in_part"];
    const measures: MeasureOf =
      kind === "outcome_share"
        ? { kind, ended }
        : kind === "before_after"
          ? { kind, ended, day: "2025-01-01" }
          : { kind };
    const by = kind === "outcome_share" || kind === "before_after" ? "decision" : null;
    const read = measureIn(recipe({ measures, within: [], by }), kind);
    assert.deepEqual(read?.measures, "ended" in measures ? { ...measures, ended: [...ended].reverse() } : measures);
    // A condition of the member's own makes it another calculation.
    const { steps, ...rest } = recipe({ measures, within: [], by });
    const [counted, ...more] = steps;
    if (counted?.op !== "select") assert.fail("it begins with what is counted");
    const own = { ...counted, where: [...counted.where, { field: "date", test: "ge", value: "2025-01-01" } as const] };
    assert.equal(measureIn({ ...rest, steps: [own, ...more] }, kind), null);
  }
  const refused: readonly Measure[] = [
    { measures: { kind: "outcome_share", ended: ["met"] }, within: [], by: "decision" },
    { measures: { kind: "outcome_share", ended: [] }, within: [], by: "decision" },
    { measures: { kind: "outcome_share", ended: ["met", "met_late", "overdue"] }, within: [], by: "state" },
    { measures: { kind: "before_after", ended: ["denied"], day: "2025-02-30" }, within: [], by: "decision" },
    { measures: { kind: "consistency", alike: [] }, within: [], by: "decision" },
    { measures: { kind: "consistency", alike: ["state"] }, within: [], by: "decision" },
    { measures: { kind: "waiver_share" }, within: [], by: "decision" },
    asked(["year"], ["year"]),
  ];
  assert.deepEqual(
    refused.map(recipeOf),
    refused.map(() => null),
  );
});
