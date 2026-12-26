// The table of the contract's head by which a pinned finding falls, row by row: each arm against what can be read now.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fellBy, type NowOf, type Pin } from "../src/findings.ts";

const pin = <Arm extends Pin["arm"]>(arm: Arm, more: object = {}) =>
  ({ arm, ...more }) as unknown as Extract<Pin, { readonly arm: Arm }>;

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
test("a held or published finding falls by what its case came to", () => {
  const held = pin("held");
  assert.deepEqual(fellBy("held", held, "held"), []);
  assert.deepEqual(fellBy("held", held, "void"), ["check_void"]);
  assert.deepEqual(fellBy("held", held, null), ["check_unread"]);
  const published = pin("published");
  assert.deepEqual(fellBy("published", published, { isWithdrawn: false }), []);
  assert.deepEqual(fellBy("published", published, { isWithdrawn: true }), ["edition_withdrawn"]);
  assert.deepEqual(fellBy("published", published, null), ["check_unread"]);
});

// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
test("an accepted finding falls by its acceptance and by its publisher's moves, though either was put back", () => {
  const since = "2026-02-01T00:00:00.000Z";
  const known = ["new_edition", 2, null] as const;
  const accepted = pin("accepted", { since, moves: [known] });
  type Now = NonNullable<NowOf["accepted"]>;
  const by = (now: Partial<Now>) => fellBy("accepted", accepted, { inForce: true, since, moves: [known], ...now });
  assert.deepEqual(by({}), []);
  assert.deepEqual(by({ inForce: false }), ["acceptance_ended"]);
  // Suspended and in force again: the instant is another.
  assert.deepEqual(by({ since: "2026-03-01T00:00:00.000Z" }), ["acceptance_ended"]);
  assert.deepEqual(by({ since: null }), ["acceptance_unread"]);
  assert.deepEqual(fellBy("accepted", accepted, null), ["acceptance_unread"]);
  // What the signed text told first, the docket's entry tells later: the same move.
  assert.deepEqual(by({ moves: [["new_edition", 2, 7]] }), []);
  assert.deepEqual(by({ moves: [known, ["new_edition", 3, 8]] }), ["source_moved"]);
  assert.deepEqual(by({ moves: [known, ["withdrawn", { through: 1 }, 9]] }), ["source_moved"]);
  assert.deepEqual(by({ inForce: false, moves: [["withdrawn", 1, 9]] }), ["acceptance_ended", "source_moved"]);
});
