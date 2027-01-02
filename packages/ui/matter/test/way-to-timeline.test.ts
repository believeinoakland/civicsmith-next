// Where the form that links a cure leads once it was refused, since what was chosen doesn't show that it was put right.
import assert from "node:assert/strict";
import test from "node:test";
import { said } from "@civicsmith/ui-shell";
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
type Act = { readonly refused: (refusal: { readonly code: string }) => void };

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("a link refused as no cure leads to the office's timeline, with the document it is recorded from, and another refusal doesn't", () => {
  const kept: object[] = [];
  const { view, says } = formOf({ by: "undone" }, (change) => void kept.push(change));
  assert.ok(!says("screen.matter.cure-record-from"));
  const { refused } = givenTo<Act>(view, "link_cure");
  refused({ code: "court_notice_unread" });
  assert.deepEqual(kept, []);
  refused({ code: "not_a_cure" });
  assert.deepEqual(kept, [{ open: { ...FORM, by: "undone", isNoCure: true } }]);

  const undone = formOf({ by: "undone", isNoCure: true });
  const at = undone.keys.indexOf("screen.matter.cure-record-from");
  assert.deepEqual(undone.keys.slice(at, at + 3), [
    "screen.matter.cure-record-from",
    "screen.matter.looked",
    "screen.matter.cure-to-timeline",
  ]);
  const followed = formOf({ by: "followed", isNoCure: true });
  assert.ok(followed.says("screen.matter.cure-record-order") && followed.text.includes("/app/timeline/ENT-1"));
  assert.ok(!followed.says("screen.matter.cure-record-from"));
});
