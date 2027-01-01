// What a plan's page says of a date whose day wasn't found in the words cited for it, at its option and where the plan
// stands.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { AT, yes } from "./given.ts";
import { planOn } from "./plan-drawn.ts";
import { PLAN } from "./plan-given.ts";

const THEIRS: string = codeWord("civil-time", "body");
const UNFOUND = "screen.action.day-not-found";
/** Which of the two the page says, however often: an option's dates stand in its row and under it. */
const told = ({ keys }: ReturnType<typeof planOn>): readonly string[] => [
  ...new Set(keys.filter((key) => key === THEIRS || key === UNFOUND)),
];

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
test("a day that wasn't found in the words cited for it is told as that, and as nobody's", () => {
  const atOption = (more: { readonly isDueUnfound?: true }) =>
    told(
      planOn({
        options: PLAN.options.map((one) => ({ ...one, dates: one.dates.map((date) => ({ ...date, ...more })) })),
      }),
    );
  assert.deepEqual([atOption({}), atOption({ isDueUnfound: true })], [[THEIRS], [UNFOUND]]);

  const { due } = PLAN.options.flatMap(({ dates }) => dates)[0] ?? assert.fail("an option has a date");
  const waiting = (more: object) => {
    const standing = yes({
      ...{ asOf: AT, matters: [], waits: [{ clock: "CLOCK-1", action: "ACTN-1", basis: null, due, ...more }] },
      ...{ checkpoints: [], holds: [], declined: [], aside: [], escalations: [], watches: [], withheld: false },
    });
    const options = PLAN.options.map((one) => ({ ...one, dates: [] }));
    return told(planOn({ options }, "joined", { standing: true }, undefined, undefined, { standing }));
  };
  assert.deepEqual([waiting({}), waiting({ isDueUnfound: true })], [[THEIRS], [UNFOUND]]);
});

// canon:fgdedr — Only a rule may be called a deadline the law sets
test("what a rule counts from a day that wasn't found isn't told as set by the law, and what must come first stays told", () => {
  const LAW = "screen.due-date.set-by-law";
  const FIRST = "screen.due-date.set-by-dependency";
  const due = (basisKind: "rule" | "dependency") => ({
    ...{ basisKind, lawSet: basisKind === "rule", trace: {} },
    due: { value: "2026-10-30", precision: "day", zone: "America/Los_Angeles" },
  });
  const options = PLAN.options.map((one) => ({ ...one, dates: [] }));
  /** The date as the plan's line of time tells it. */
  const inLine = (basisKind: "rule" | "dependency", more: object) => {
    const moment = { when: "2026-10-30", ahead: true, is: { clock: "CLOCK-1", action: "ACTN-1" } };
    const clock = { clock: "CLOCK-1", says: { act: "a", words: "Their answer", drafted: null }, due: due(basisKind) };
    const line = yes({
      given: { items: [moment], next: null, unread: false, withheld: false },
      each: [yes({ items: [], next: null }), yes({ items: [{ ...clock, ...more }], next: null })],
    });
    const { keys } = planOn({ options }, "joined", {}, undefined, undefined, { line });
    return keys.filter((key) => [LAW, FIRST, UNFOUND].includes(key));
  };
  const unfound = { isDueUnfound: true };
  assert.deepEqual([inLine("rule", {}), inLine("rule", unfound)], [[LAW], [UNFOUND]]);
  assert.deepEqual(inLine("dependency", unfound), [FIRST, UNFOUND]);
});
