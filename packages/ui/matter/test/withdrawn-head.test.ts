// What the page of an act says in the place of "Withheld" once its event was withdrawn for the reader, as recorded by mistake.
import assert from "node:assert/strict";
import test from "node:test";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { determination, NO_HARM, none, OWN, yes } from "./given.ts";

const WITHHELD = {
  norms: [none("withheld", { withheld: true, inForce: null, binds: null, answers: [] })],
  withheld: true,
};
const page = (act: object) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: NO_HARM, each: [] }) },
      before: yes({ facts: null, refusedFor: ["breach_withheld"] }),
      judged: whole(
        { determination: determination({ ...WITHHELD, act: { ...determination().act, ...act } }) },
        namedByJudged([]),
      ),
    },
  });
const SINCE = "screen.matter.since-withdrawn";
const WITHHELD_SAID = ["screen.projects.some-withheld", "screen.matter.escalation-withheld", "mark.gap.withheld.name"];

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("the head says that the event was withdrawn and leads to it, and nothing on the page is called withheld", () => {
  const { keys, says } = page({ withdrawn: true });
  assert.ok(says("screen.matter.event-withdrawn") && says("screen.matter.open-event"));
  assert.ok(keys.indexOf("screen.matter.open-event") < keys.indexOf("screen.matter.the-act"));
  // In the line beneath the heading, at the outcome, at the day of the act and at whom the rule binds.
  assert.equal(keys.filter((key) => key === SINCE).length, 4);
  assert.ok(says("screen.matter.escalation-withdrawn"));
  for (const key of WITHHELD_SAID) assert.ok(!says(key), key);
  // A document that shows the act and that the reader doesn't see is withheld all the same: the withdrawal isn't why.
  assert.ok(page({ withdrawn: true, shownBy: [] }).says("mark.gap.withheld.name"));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("of an act whose event wasn't withdrawn something withheld is said to be that alone", () => {
  const { says } = page({});
  for (const key of WITHHELD_SAID) assert.ok(says(key), key);
  for (const key of [SINCE, "screen.matter.escalation-withdrawn", "screen.matter.event-withdrawn"])
    assert.ok(!says(key), key);
});
