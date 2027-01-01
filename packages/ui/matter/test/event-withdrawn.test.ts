// The page of an act whose event was withdrawn for the reader, as recorded by mistake.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { cure, determination, harm, none, OWN, part, UNDONE, yes } from "./given.ts";

const WITHHELD = { norms: [none("withheld", { withheld: true })], withheld: true };
const shown = (change: object, parts: readonly object[]) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: harm(parts), each: [] }) },
      judged: whole({ determination: determination({ ...WITHHELD, ...change }) }, namedByJudged([])),
    },
  });

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("of an act whose event was withdrawn the page says so, and so beside the harm and the cure that were told before", () => {
  const { says } = shown(
    {
      act: { ...determination().act, withdrawn: true },
      curedBy: [cure(UNDONE, { part: null, stands: false, because: "event_withdrawn" })],
    },
    [part({ breachReads: "undetermined", part: null, stirred: ["event_withdrawn"] })],
  );
  assert.ok(says("screen.matter.event-withdrawn"));
  assert.ok(says("screen.matter.came-of-act") && says(codeWord("breach-effects", "event_withdrawn")));
  assert.ok(says("screen.matter.cure-undone"));
  assert.ok(says(codeWord("determinations.cure-shown.because", "event_withdrawn")));
});

// canon:m3nb22 — A count is a disclosure
test("of a rule withheld for another cause nothing tells of a harm or a cure", () => {
  const curedBy = [cure(UNDONE, { part: null, stands: false, because: "breach_reads_otherwise" })];
  const { says } = shown({ curedBy }, [part({ breachReads: null, part: null })]);
  assert.ok(!says("screen.matter.came-of-act") && !says("screen.matter.cure-undone"));
  assert.ok(!says("screen.matter.event-withdrawn"));
});
