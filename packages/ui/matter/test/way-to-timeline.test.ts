// Where the form that links a cure leads once it was refused, since what was chosen doesn't show that it was put right.
import assert from "node:assert/strict";
import test from "node:test";
import { type RefusalCame, said } from "@civicsmith/ui-shell";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, givenTo, whole } from "./drawn.ts";
import { determination, NO_HARM, OWN, yes } from "./given.ts";

const FORM = {
  ...{ does: "cure", place: "cure harm STD-1 7.2", determination: "DETR-1", project: "PROJ-1", office: "ENT-1" },
  ...{ rule: { norm: "STD-1", portion: "7.2" }, nth: 1, later: null, looking: null, isNoCure: false },
  passage: { document: "INFO-2", address: "c2", shown: said("screen.matter.looked") },
};
const formOf = (change: object, remember: (change: object) => void = () => {}) =>
  drawn(matter, {
    subject: "DETR-1",
    remember,
    memory: { open: { ...FORM, ...change } },
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: NO_HARM, each: [] }) },
      judged: whole({ determination: determination() }, namedByJudged([])),
    },
  });
type Act = { readonly refused: (refusal: RefusalCame) => void };
const noCure = (reason: string): RefusalCame => ({ code: "not_a_cure", facts: [{ name: "reason", code: reason }] });

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("a link refused for what the timeline may mend leads to the office's, with the document it is recorded from, and another refusal doesn't", () => {
  const kept: object[] = [];
  const { view, says } = formOf({ by: "undone" }, (change) => void kept.push(change));
  assert.ok(!says("screen.matter.cure-record-from"));
  const { refused } = givenTo<Act>(view, "link_cure");
  refused({ code: "court_notice_unread" });
  assert.deepEqual(kept, []);
  for (const reason of ["not_the_office", "order_untold", "not_after"]) refused(noCure(reason));
  assert.deepEqual(
    kept,
    [true, true, false].map((isNoCure) => ({ open: { ...FORM, by: "undone", isNoCure } })),
  );

  const undone = formOf({ by: "undone", isNoCure: true });
  const at = undone.keys.indexOf("screen.matter.cure-record-from");
  assert.deepEqual(undone.keys.slice(at, at + 3), [
    "screen.matter.cure-record-from",
    "screen.matter.looked",
    "screen.matter.cure-to-timeline",
  ]);
  // Another that is chosen in its place wasn't refused.
  const again: object[] = [];
  const pressed = formOf({ by: "undone", isNoCure: true }, (change) => void again.push(change));
  givenTo<{ readonly does: () => void }>(pressed.view, "drop-undone").does();
  assert.deepEqual(again, [{ open: { ...FORM, by: "undone", passage: null, isNoCure: false } }]);
  const followed = formOf({ by: "followed", isNoCure: true });
  assert.ok(followed.says("screen.matter.cure-record-order") && followed.text.includes("/app/timeline/ENT-1"));
  assert.ok(!followed.says("screen.matter.cure-record-from"));
});
