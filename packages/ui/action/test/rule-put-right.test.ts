// What a member is shown where a cure that not everyone in the project sees was linked to something that a letter or a
// packet speaks of, apart from what tells otherwise of a rule; and why a letter has no statement while the event behind a
// cure is withdrawn. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { called, keysIn } from "@civicsmith/ui-shell";
import { placedSaid } from "../src/stating.ts";
import { blankIn, rulesOtherwise } from "../src/text-parts.ts";

type Rules = Parameters<typeof rulesOtherwise>[0];
const ruled = (...of: readonly boolean[]): Rules =>
  of.map((putRight) => ({ norm: "STD-1" as Rules[number]["norm"], portion: null, citedAs: "§ 41", putRight }));
const keysOf = (rules: Rules, screen: Parameters<typeof rulesOtherwise>[1]): readonly string[] => {
  const view = rulesOtherwise(rules, screen);
  return view === null ? [] : keysIn(view);
};

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("that something put an act right is told by words of its own, in a letter and in a packet, and of nothing nothing is", () => {
  for (const screen of ["screen.send", "screen.brief-counsel"] as const) {
    const [other, cured] = [`${screen}.rule-otherwise`, `${screen}.rule-put-right`];
    const only = keysOf(ruled(true), screen);
    assert.ok(only.includes(cured) && only.includes(`${cured}-says`) && !only.includes(other));
    const both = keysOf(ruled(false, true), screen);
    assert.ok(both.includes(cured) && both.includes(other));
    assert.ok(!keysOf(ruled(false), screen).includes(cured));
    assert.deepEqual(keysOf([], screen), []);
  }
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a statement that waits for an event that was withdrawn says so, where it stood and where it would", () => {
  const placed = {
    ...{ determination: "DETR-1", norm: "NORM-1", portion: null, says: "The rule was not followed.", now: null },
    ...{ stands: "cure_withdrawn", statedBy: null, from: [], withheld: false },
  } as unknown as Parameters<typeof placedSaid>[0];
  const shown = placedSaid(placed, (id) => called(id));
  assert.ok((keysIn(shown) as readonly string[]).includes("filings.statement-placed.stands.cure_withdrawn"));
  const blank = blankIn({}, { name: "statement", value: null, why: "cure_withdrawn" });
  assert.ok((keysIn(blank) as readonly string[]).includes("filings.cure_withdrawn"));
  // Where a document stands in the way, the blank says so as the statement does, with what the member can do.
  const none = blankIn({}, { name: "statement", value: null, why: "undetermined" });
  assert.deepEqual(keysIn(none), ["filings.statement-placed.stands.gone"]);
});
