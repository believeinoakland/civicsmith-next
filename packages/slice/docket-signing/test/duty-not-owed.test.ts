// Which disclosures of an edition are of no conflict of the record, so that none is taken to be of another.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isOfLaw } from "../src/meant.ts";

const standard = { citedAs: "Harbour rules 3" };
const legs = [
  { target: { kind: "occurrence" } },
  { target: { kind: "content" } },
  { target: { kind: "standard" }, standard },
  { target: { kind: "derived_connection" } },
];
const edition = { chain: [{ key: "lease", legs }] };
const side = (at: Parameters<typeof isOfLaw>[1]["sides"][0]["at"], says = "Every pier is inspected each year.") =>
  isOfLaw(edition, { standing: "not_shown", sides: [{ at, says }] });

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("a record not shown that tells otherwise whether a duty's law had ended, how a rule stood, or when an event was, is no conflict that a docket may owe", () => {
  const leg = (n: number, says?: string) => side({ to: "leg", finding: "lease", leg: n }, says);
  assert.deepEqual([leg(0), leg(1)], [true, false]);
  assert.deepEqual([leg(2, standard.citedAs), leg(2)], [true, false], "a conflict has the rule's own words");
  assert.equal(side({ to: "determination", item: 0 }), true);
  assert.deepEqual([leg(3), side({ to: "timeline", lane: "they_did", item: 0 })], [true, true], "of an event");
  assert.equal(side({ to: "finding", finding: "lease" }), false);
});
