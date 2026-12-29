// A trigger's condition: how it is read from outside, the money facts it names, and each line of the table by which an
// event lies to it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseFigure } from "@civicsmith/found-calc";
import { conditionStands, type HeldAgainst, moneyFactsIn, readFields, type TriggerCondition } from "../contract.ts";

const figure = (text: string) => {
  const { ok, ...read } = parseFigure(text) as { readonly ok: boolean };
  assert.equal(ok, true, text);
  return read as HeldAgainst["figures"][number][number];
};
const figures = (...all: readonly string[][]) => all.map((states) => states.map(figure));
const of = { kind: null, phase: null, stage: null };
const limit = (including: boolean) => ({ limit: "MNY-2026-1" as never, including });
/** Over $50,000; $50,000 or more; up to $50,000; and from $50,000 to $90,000. */
const OVER: TriggerCondition = { from: limit(false), upTo: null, of };
const LEAST: TriggerCondition = { from: limit(true), upTo: null, of };
const MOST: TriggerCondition = { from: null, upTo: limit(true), of };
const BETWEEN: TriggerCondition = { from: limit(true), upTo: limit(true), of };

const FIFTY = [figure("$50,000")];
const limits = ({ from, upTo }: TriggerCondition) => ({
  ...(from === null ? {} : { from: FIFTY }),
  ...(upTo === null ? {} : { upTo: from === null ? FIFTY : [figure("$90,000")] }),
});

// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
test("an event lies within a condition or outside by the first line of the table that holds", () => {
  const table: readonly (readonly [string, TriggerCondition, Partial<HeldAgainst>, string])[] = [
    ["no figure of the limit", OVER, { from: null, figures: figures(["$60,000"]) }, "limit_not_held"],
    ["one of two limits", BETWEEN, { upTo: null, figures: figures(["$60,000"]) }, "limit_not_held"],
    ["no amount", OVER, { figures: [] }, "amount_not_held"],
    ["another currency", OVER, { figures: figures(["€60,000"]) }, "currency_differs"],
    ["none at all", OVER, { figures: figures(["60,000"]) }, "currency_differs"],
    ["more", OVER, { figures: figures(["$50,000.01"]) }, "within"],
    ["just that, left out", OVER, { figures: figures(["$50,000"]) }, "outside"],
    ["just that, taken in", LEAST, { figures: figures(["$50,000"]) }, "within"],
    ["less than the most", MOST, { figures: figures(["$49,000"]) }, "within"],
    ["between the two", BETWEEN, { figures: figures(["$60,000"]) }, "within"],
    ["past the upper of two", BETWEEN, { figures: figures(["$90,001"]) }, "outside"],
    ["two states on one side", OVER, { figures: figures(["$60,000", "$70,000"]) }, "within"],
    ["two states on two sides", OVER, { figures: figures(["$60,000", "$40,000"]) }, "amount_unsettled"],
    ["a range over the limit", OVER, { figures: figures(["$40,000-60,000"]) }, "amount_unsettled"],
    ["about so much", OVER, { figures: figures(["about $60,000"]) }, "amount_unsettled"],
    ["an adjustment beside it", OVER, { figures: figures(["$60,000"]), adjusted: true }, "amount_unsettled"],
    ["each past the most", MOST, { figures: figures(["$60,000"], ["$70,000"]) }, "outside"],
    ["each past the least", OVER, { figures: figures(["$60,000"], ["$70,000"]) }, "within"],
    ["one of several past the least", OVER, { figures: figures(["$60,000"], ["$10,000"]) }, "amount_unsettled"],
    ["each below the least", OVER, { figures: figures(["$30,000"], ["$30,000"]) }, "amount_unsettled"],
    ["one that takes away", OVER, { figures: figures(["$60,000"], ["-$70,000"]) }, "amount_unsettled"],
    ["each between two", BETWEEN, { figures: figures(["$60,000"], ["$70,000"]) }, "amount_unsettled"],
    [
      "a limit that moved, between the two",
      OVER,
      { from: figures(["$50,000", "$60,000"])[0] ?? null, figures: figures(["$55,000"]) },
      "amount_unsettled",
    ],
    [
      "a limit that moved, past both",
      OVER,
      { from: figures(["$50,000", "$60,000"])[0] ?? null, figures: figures(["$65,000"]) },
      "within",
    ],
  ];
  const read = table.map(([held, condition, given]) => {
    const answer = conditionStands(condition, { ...limits(condition), figures: [], adjusted: false, ...given });
    return [held, answer.lies === "undetermined" ? answer.why : answer.lies];
  });
  assert.deepEqual(
    read,
    table.map(([held, , , lies]) => [held, lies]),
  );
});

// canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
test("a condition is read with its limits named among the money facts, and refused where it says none or what no amount has", () => {
  const given = (onlyWhere: unknown) => ({
    modality: "duty",
    obligor: "ENT-2026-1",
    ...{ obligee: null, actingFor: null, commitsTo: null, enforcer: null, matter: null },
    ...{ delegation: null, reviews: null, focus: null, exceptions: [], observers: [], reported: [] },
    performance: { act: "answer", moneyFacts: ["MNY-2026-1", "MNY-2026-9"], reaches: [] },
    source: { kind: "dependency", why: "the vote needs it" },
    trigger: { kind: "event", eventKind: "award", entity: "ENT-2026-1", onlyWhere },
    due: { basis: "window", date: null },
  });
  const upTo = { limit: "MNY-2026-2", including: true };
  const one = { ...BETWEEN, upTo, of: { kind: "allocation", phase: "adopted", stage: null } };
  const read = readFields(given(one));
  assert.ok(read.ok);
  assert.deepEqual(read.value.trigger, given(one).trigger);
  assert.deepEqual(moneyFactsIn(read.value), ["MNY-2026-1", "MNY-2026-9", "MNY-2026-2"]);
  const wrong = [
    { ...one, from: null, upTo: null },
    { ...one, upTo: { ...upTo, including: "yes" } },
    { ...one, of: { ...one.of, kind: "award" } },
    { from: one.from, upTo },
    null,
  ];
  assert.deepEqual(
    wrong.map((each) => readFields(given(each))),
    wrong.map(() => ({ ok: false, code: "arguments_malformed" })),
  );
});
