// What a page of Matter says beside a rule that is in force again since the vote that took it back was withdrawn, as
// recorded by mistake.
import assert from "node:assert/strict";
import test from "node:test";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { keysNamed } from "../src/things.ts";
import { drawn, whole } from "./drawn.ts";
import { AT, determination, harm, none, norm, OWN, yes } from "./given.ts";

const VOTE = {
  ...{ id: "EVT-9", kind: "meeting", when: { value: "2024-02-01", precision: "day", zone: "UTC" }, putOff: false },
  ...{ concerns: [], participants: [], within: null },
};
const right = { withdrawn: null, undone: [{ by: "bea", at: AT, reason: "It never took place.", was: VOTE }] };
const shown = (rule: ReturnType<typeof norm>, each: readonly object[]) =>
  drawn(matter, {
    subject: "DETR-1",
    readings: {
      ...{ own: yes(OWN), court: yes({ tell: false, told: [] }), harm: yes({ given: harm([]), each: [] }) },
      judged: whole(
        { determination: determination({ norms: [rule] }) },
        namedByJudged([]),
        null,
        each.map((one) => yes(one)),
      ),
    },
  });
const SAYS = "screen.standard.undone-withdrawn";

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("the vote that took a rule back and was withdrawn stands once beside the rule, by who withdrew it, and leads to it", () => {
  const { says, text, keys } = shown(norm("not_followed"), [right, right]);
  assert.ok(says(SAYS));
  assert.deepEqual(keys, shown(norm("not_followed"), [right]).keys);
  assert.ok(text.includes("EVT-9") && text.includes("bea"));
  assert.ok(!shown(norm("not_followed"), [{ withdrawn: null, undone: [] }]).says(SAYS));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("nothing is asked or said of a rule that is withheld", () => {
  const withheld = none("withheld", { withheld: true, inForce: null });
  const asked = (rule: object) =>
    keysNamed(namedByJudged([])({ determination: determination({ norms: [rule] }) } as never));
  assert.ok(asked(norm("not_followed")).some((key) => key.startsWith("undone ")));
  assert.ok(!asked(withheld).some((key) => key.startsWith("undone ")));
  assert.ok(!shown(withheld, [right]).says(SAYS));
});
