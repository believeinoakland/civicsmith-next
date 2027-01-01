// Why no case can state an outcome that waits for one: said beside it on the act's page, by the one cause, with its document.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { CASES, carried, cure, determination, NO_HARM, OWN, UNDONE, yes } from "./given.ts";

/** The page of an act that the office undid, where that waits for a case. */
const waits = (change: object) => {
  const on = { determination: determination({ curedBy: [cure(UNDONE)] }) };
  return drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: NO_HARM, each: [] }) },
      judged: whole(on, namedByJudged([])),
      waiting: yes({
        given: on,
        each: [
          yes({
            given: { cases: CASES, next: null },
            each: CASES.map(({ case: id }) =>
              yes({ carried: id === "CASE-1" ? [carried({ cure: "cure-1" }, change)] : [], past: [] }),
            ),
          }),
        ],
      }),
    },
  });
};
const why = (code: string, paper: string | null = null) => ({ why: code, paper, cannotGo: null });

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
test("an undoing that counts here and that no case can state says so once, with its cause, its document and the way back", () => {
  const stands = waits({});
  assert.ok(!stands.says("screen.case.outcome-no-case") && !stands.says("screen.matter.waits-no-more"));
  const named = ({ text }: typeof stands) => text.split(`"document","id":"${UNDONE.undone.document}"`).length - 1;
  const lacks = waits({ out: why("day_not_in_line", UNDONE.undone.document) });
  assert.ok(lacks.says("screen.case.outcome-no-case") && lacks.says(codeWord("case-checks", "day_not_in_line")));
  assert.equal(named(lacks), named(stands) + 1);
  assert.ok(lacks.acts.includes("withdraw_carried"));
  const over = waits({ holds: false, out: why("event_withdrawn") });
  assert.ok(over.says(codeWord("case-checks", "event_withdrawn")) && !over.says("screen.matter.waits-no-more"));
  assert.equal(named(over), named(stands));
});
