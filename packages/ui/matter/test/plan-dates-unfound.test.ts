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
