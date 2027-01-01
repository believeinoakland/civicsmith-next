// That a calculation of a published case counts a figure that wasn't found stands in its box on the page, and not in the
// signed text alone.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { restOf } from "../src/about.ts";

const held = (some: object) => ({
  ...{ question: "What was awarded?", terms: { counts: "awards", population: null, definition: null } },
  ...{ period: { value: "2026", precision: "edtf", zone: "America/Halifax" }, recomputed: "agrees", disclosed: null },
  ...some,
});
const says = (some: object): boolean => {
  const facts = { findings: null, chain: null, materials: null, calculations: [held(some)] };
  return (keysIn(restOf(facts as never, false, null)) as readonly string[]).includes("screen.published.counts-unfound");
};

// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
test("a calculation that counts a figure which wasn't found says so, and no other does", () => {
  assert.deepEqual([says({ countsUnfound: true }), says({})], [true, false]);
});
