// The page of an act once every paper went by which the reader knew it.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { cure, determination, harm, none, OWN, part, UNDONE, yes } from "./given.ts";

const shown = (change: object, parts: readonly object[]) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: harm(parts), each: [] }) },
      judged: whole(
        { determination: determination({ norms: [none("withheld", { withheld: true })], withheld: true, ...change }) },
        namedByJudged([]),
      ),
    },
  });
const GONE = codeWord("determinations.cure-shown.because", "act_gone");

// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("the harm and the cure that were told before are shown still, with what went, and never that an event was withdrawn", () => {
  const { says } = shown({ curedBy: [cure(UNDONE, { part: null, stands: false, because: "act_gone" })] }, [
    part({ breachReads: "undetermined", part: null, stirred: ["act_gone"] }),
  ]);
  assert.ok(says("screen.matter.came-of-act") && says(codeWord("breach-effects", "act_gone")));
  assert.ok(says("screen.matter.cure-undone") && says(GONE));
  assert.ok(!says("screen.matter.event-withdrawn"));
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("the later act's page goes on saying that it was linked as what put an earlier one right", () => {
  const change = { breach: "DETR-0", stands: false, because: "act_gone" };
  const { says } = shown({ cures: [cure({ followed: "DETR-1" }, change)] }, []);
  assert.ok(says("screen.matter.cures-earlier") && says(GONE) && !says("screen.matter.event-withdrawn"));
});
