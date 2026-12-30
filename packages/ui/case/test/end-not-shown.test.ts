// What an owner is shown where the case would say that a record not shown is in conflict with a finding, since something
// that not everyone in the project may see tells otherwise whether the law behind a duty had ended.
import assert from "node:assert/strict";
import test from "node:test";
import type { CaseWant, EndToldOtherwise } from "@civicsmith/slice-case-check-forms";
import { candidatesOf } from "../src/case-seen.ts";
import { at, beside, checked, standing } from "./a-draft.ts";

type Want = Extract<CaseWant, { readonly want: "conflict_acknowledged" }>;
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const want = (last: EndToldOtherwise["last"]): Want => ({
  ...{ told: "owners", want: "conflict_acknowledged", finding: id("INQ-1"), conflict: id("DUT-1 2041") },
  ...{ end: { leg: 0, last }, stated: "record_not_shown", unseen: last === null, shown: id("s") },
});
const shown = (last: EndToldOtherwise["last"]) =>
  at({ standing: standing("owner"), check: beside(checked({ wants: [want(last)] })) });

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
test("each owner is warned and may acknowledge it; the day and the paper are for one who may see them", () => {
  const [sees, not] = [shown({ day: "2041-06-30", exact: true, of: id("INFO-9") }), shown(null)];
  for (const one of [sees, not]) {
    assert.ok(one.says("screen.case.points-to-source") && one.says("screen.case.acknowledge-conflict"));
    assert.ok(!one.says("screen.case.explain"), "no words of the team's stand beside it");
  }
  assert.ok(sees.says("screen.case.duty-otherwise") && sees.says("screen.publish.ended-last"));
  assert.ok(sees.says("screen.publish.ended-shown") && !sees.says("screen.case.side-unseen"));
  assert.ok(not.says("screen.case.side-unseen") && !not.says("screen.case.duty-otherwise"));
  assert.ok(!not.says("screen.publish.ended-last") && !not.says("screen.publish.ended-shown"));
  assert.deepEqual(candidatesOf({ wants: [want(null)], notices: [] }), [], "it is read as no contradiction");
});
