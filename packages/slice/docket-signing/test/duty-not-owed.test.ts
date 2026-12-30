// Which disclosures of an edition are of no conflict of the record, so that none is taken to be of another.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isOfDuty } from "../src/meant.ts";

const legs = [{ target: { kind: "occurrence" } }, { target: { kind: "content" } }];
const edition = { chain: [{ key: "lease", legs }] };

// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
test("a record not shown that tells otherwise whether a duty's law had ended is no conflict that a docket may owe", () => {
  const leg = (n: number) => isOfDuty(edition, { sides: [{ at: { to: "leg", finding: "lease", leg: n } }] });
  assert.deepEqual([leg(0), leg(1)], [true, false]);
  assert.equal(isOfDuty(edition, { sides: [{ at: { to: "finding", finding: "lease" } }] }), false);
});
