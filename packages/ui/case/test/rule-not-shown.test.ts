// What an owner is shown where the case would say that a record not shown is in conflict with a finding, since something
// that not everyone in the project may see tells otherwise whether a rule was in force or bound the office, or when an act or an
// event was.
import assert from "node:assert/strict";
import test from "node:test";
import type { CaseWant, RuleToldOtherwise } from "@civicsmith/slice-case-check-forms";
import { candidatesOf } from "../src/case-seen.ts";
import { at, beside, checked, standing } from "./a-draft.ts";

type Want = Extract<CaseWant, { readonly want: "conflict_acknowledged" }>;
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const want = (where: RuleToldOtherwise["at"], unseen: boolean): Want => ({
  ...{ told: "owners", want: "conflict_acknowledged", finding: id("INQ-1"), conflict: id("STD-1 ENT-1") },
  ...{ end: { rule: id("STD-1"), at: where }, stated: "record_not_shown", unseen, shown: id("s") },
});
const shown = (where: RuleToldOtherwise["at"], unseen: boolean) =>
  at({ standing: standing("owner"), check: beside(checked({ wants: [want(where, unseen)] })) });

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
test("each owner is warned and may acknowledge it; what it is of is told to one who may see it", () => {
  const [sees, not] = [shown({ leg: 0 }, false), shown({ determination: id("DETR-1") }, true)];
  for (const one of [sees, not]) {
    assert.ok(one.says("screen.case.acknowledge-conflict"));
    assert.ok(!one.says("screen.case.explain"), "no words of the team's stand beside it");
    assert.ok(!one.says("screen.case.duty-otherwise"));
  }
  assert.ok(sees.says("screen.case.points-to-source") && !sees.says("screen.case.points-to-source-rule"));
  assert.ok(not.says("screen.case.points-to-source-rule"), "it is the rule by which the act is judged");
  assert.ok(sees.says("screen.case.rule-otherwise") && !sees.says("screen.case.side-unseen"));
  assert.ok(not.says("screen.case.side-unseen") && !not.says("screen.case.rule-otherwise"));
  assert.ok(sees.says("screen.published.leg-of") && !not.says("screen.published.leg-of"));
  assert.deepEqual(
    candidatesOf({ wants: [want({ leg: 0 }, false)], notices: [] }),
    [],
    "it is read as no contradiction",
  );
});

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("where it is of the act itself the determination is named and no rule", () => {
  const of = (unseen: boolean) => {
    const one = want({ determination: id("DETR-1") }, unseen);
    const wants = [{ ...one, end: { rule: null, at: { determination: id<never>("DETR-1") } } }];
    return at({ standing: standing("owner"), check: beside(checked({ wants })) });
  };
  const [sees, not] = [of(false), of(true)];
  assert.ok(sees.says("screen.case.act-otherwise") && !sees.says("screen.case.rule-otherwise"));
  assert.ok(sees.says("screen.case.points-to-source-rule"), "it is left out with the act's rules");
  assert.ok(not.says("screen.case.side-unseen") && !not.says("screen.case.act-otherwise"));
});

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("where it is of an event the leg or the event is named, and of one on the timeline that it may be left out of it", () => {
  const of = (where: RuleToldOtherwise["at"], unseen = false) => {
    const wants = [{ ...want(where, unseen), end: { rule: null, at: where } }];
    return at({ standing: standing("owner"), check: beside(checked({ wants })) });
  };
  const [leg, lane, not] = [of({ leg: 0 }), of({ event: id("EVT-1") }), of({ event: id("EVT-1") }, true)];
  for (const one of [leg, lane])
    assert.ok(one.says("screen.case.event-otherwise") && !one.says("screen.case.act-otherwise"));
  assert.ok(leg.says("screen.case.points-to-source") && leg.says("screen.published.leg-of"));
  assert.ok(lane.says("screen.case.points-to-source-event") && !lane.says("screen.case.points-to-source"));
  assert.ok(not.says("screen.case.side-unseen") && !not.says("screen.case.event-otherwise"));
});
