// A place flagged to be covered whose kind is kept from the reader: one line, the same for each. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { BROUGHT, drawn, yes } from "./drawing.ts";

// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
test("a place told alone is to be looked at again, and is covered as the kind and for the reason that the member gives", () => {
  const place = { at: "page" as const, page: 2 };
  const candidates = [{ candidate: 4, place, class: null, reason: "", byAssistant: true }];
  const readings = { redactions: yes({ candidates, redactions: [], refused: null }) };
  const { keys, presses, acts, kept } = drawn(BROUGHT, { readings });
  assert.ok(keys.includes("screen.document.flagged-again"));
  assert.deepEqual(acts.get("pass_over_candidates")?.args({}), { document: "INFO-1", candidates: [4] });
  const take = presses.get("take-4") as unknown as (given: object) => void;
  const given = (kind: string | null, why: string) => ({
    typed: (name: string) => (name === "cover-why-0" ? why : ""),
    chosen: (name: string) => (name === "cover-class-0" ? kind : null),
  });
  take(given(null, "Her number."));
  take(given("contact", "Her number."));
  assert.deepEqual(kept, [
    { coverMissing: "screen.document.cover-needed" },
    { covers: [{ place, class: "contact", reason: "Her number." }], stays: [], coversAdded: 1, coverMissing: null },
  ]);
});
