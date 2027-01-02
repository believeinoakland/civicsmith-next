// What a copy for a reader outside says beside a side whose document nobody looked through yet.
import assert from "node:assert/strict";
import { test } from "node:test";
import { coveredByForm } from "../src/copied.ts";

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
test("a side that gives no amount says nothing of whether the figure beneath it was found, and the other still does", () => {
  const making = {
    reach: { materials: [{ material: "INFO-1" }] },
    events: [],
    stated: () => ({ stated: "the minutes", travels: { as: "unchecked" } }),
    state: { given: { jurisdiction: () => ({ view: {} }) } },
  };
  const side = (material: string) => ({ at: { to: "material", material }, says: "$9,500", beneathNotInText: true });
  const contradictions = [{ sides: [side("the minutes"), side("the bill")] }];
  const facts = { chain: [], calculations: [], determinations: [], outcomes: [], contradictions };
  const made = coveredByForm(making as never, { facts, undrawn: [] } as never).facts.contradictions;
  const [covered, open] = made?.[0]?.sides ?? [];
  assert.ok(covered !== undefined && "says" in covered);
  assert.deepEqual(["beneathNotInText" in covered, covered.says === "$9,500"], [false, false]);
  assert.deepEqual(open, side("the bill"));
});
