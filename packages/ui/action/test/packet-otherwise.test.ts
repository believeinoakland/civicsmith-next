// What a member who reads a counsel packet is shown where something that they may see, and not everyone in the project,
// tells otherwise of a rule in it; and that nothing is shown where they are told of none. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { briefCounsel } from "../src/counsel.ts";
import { drawn, OWN, words, yes } from "./drawn.ts";

const PACKET = {
  ...{ packet: "BRIEF-1", version: 1, action: null, project: OWN.project, for: "claim", tier: "undetermined" },
  ...{ counsel: null, marked: ["for_counsels_review", "no_legal_advice", "not_for_filing"], moved: false, seen: "s1" },
  ...{ why: words("They threatened to sue."), by: "mai", at: "2026-10-09T17:00:00.000Z" },
  holds: {
    matters: [
      {
        ...{ determination: "DET-1", standing: { is: "live" }, rests: [], norms: ["NORM-1"] },
        states: [{ norm: "NORM-1", portion: null, says: null, from: [], why: "not_stated" }],
      },
    ],
    ...{ challenged: [], pressure: [], exhibits: [], standard: null, norms: [], theories: [], deadlines: [] },
    chronology: { whatTheyDid: [], whatWeDid: [], refused: [], cut: false },
    ...{ stake: null, discloses: [], brief: null, organizations: [], removed: [], gone: false, withheld: false },
  },
};
const told = (otherwise: readonly object[]) =>
  drawn(briefCounsel, {
    subject: "BRIEF-1",
    readings: {
      ...{ own: yes([OWN]), court: yes({ tell: false, told: [] }), cases: yes({ cases: [], next: null }) },
      one: yes({ given: { packet: PACKET, versions: 1, otherwise }, more: {} }),
    },
  });
const [WARNED, SAYS, SAVE] = ["rule-otherwise", "rule-otherwise-says", "save"].map(
  (key) => `screen.brief-counsel.${key}`,
) as [string, string, string];

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a member is warned of it above the packet, and may take the file out or write the next version; and one who is told of none sees nothing of it", () => {
  const warned = told([{ norm: "NORM-1", portion: null, citedAs: "P.E.B.L. § 41", putRight: false }]);
  assert.ok(warned.says(WARNED) && warned.says(SAYS));
  assert.ok(warned.keys.indexOf(WARNED) < warned.keys.indexOf("screen.brief-counsel.matters"));
  const none = told([]);
  for (const key of [WARNED, SAYS]) assert.ok(!none.says(key), key);
  for (const one of [warned, none]) assert.ok(one.says(SAVE) && one.says("screen.brief-counsel.next"));
});
