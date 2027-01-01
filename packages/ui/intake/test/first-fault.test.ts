// A form of Watched addresses that was refused for several fields: the first of them, as they stand on the page, is the one
// the member is brought to. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { watched } from "../src/watched.ts";
import { drawn } from "./drawing.ts";

const EACH = [
  { field: "budget.perRun", fault: "out_of_bounds" },
  { field: "scope", fault: "address_malformed" },
];
/** Every part of a drawing that the member is brought to, as text. */
function broughtTo(at: unknown): readonly string[] {
  if (typeof at !== "object" || at === null) return [];
  const { attributes } = at as { readonly attributes?: { readonly "data-brings"?: boolean } };
  return [
    ...(attributes?.["data-brings"] === true ? [JSON.stringify(at)] : []),
    ...Object.values(at).flatMap(broughtTo),
  ];
}

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("the first field that is wrong is brought into view, with its mark, and again at the next refusal", () => {
  const { text, acts, kept } = drawn(watched, {
    subject: "PROJ-1",
    memory: { faults: { of: "sweep", each: EACH, nth: 1 } },
  });
  const [first = "", ...others] = broughtTo(JSON.parse(text));
  assert.deepEqual(others, []);
  assert.ok(first.includes("screen.watched.sites") && first.includes("screen.watched.https"));
  assert.ok(!first.includes("screen.watched.most-run"));
  const facts = EACH.flatMap(({ field, fault }) => [
    { name: "field", value: field },
    { name: "reason", code: fault },
  ]);
  acts.get("draft_sweep")?.refused?.({ code: "fields_refused", facts });
  assert.deepEqual(kept, [{ faults: { of: "sweep", each: EACH, nth: 2 } }]);
});
