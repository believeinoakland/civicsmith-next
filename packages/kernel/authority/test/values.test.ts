// The values authority checks where they enter, in plain Node: handles and texts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHandle } from "../contract.ts";
import { remarkOf, stakeOf } from "../src/values.ts";

// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
test("a handle is lower-case letters, digits and hyphens, two to forty-one long, beginning with a letter or digit", () => {
  for (const handle of ["ann", "a1", "x-y-z", "0day", "a".repeat(41)])
    assert.deepEqual(parseHandle(handle), { ok: true, value: handle });
  for (const handle of ["", "a", "Ann", "ann_b", "-ann", "an n", "é", "a".repeat(42), 7, null, undefined])
    assert.deepEqual(parseHandle(handle), { ok: false, code: "handle_malformed" });
});

// canon:7xvwe8 — The id admin is reserved for the founder
test("a handle a member gives is never admin, which is the founder's alone", () => {
  assert.deepEqual(parseHandle("admin"), { ok: false, code: "handle_reserved" });
});

test("a text a member writes is counted in characters, shows something, and is whole in Unicode", () => {
  const tree = "\u{1f333}";
  assert.equal(remarkOf(` ${tree.repeat(2000)}\n`), tree.repeat(2000));
  assert.equal(stakeOf(tree.repeat(1000)), tree.repeat(1000));
  assert.equal(stakeOf(tree.repeat(1001)), null);
  for (const refused of ["", " \n", "\u200b", "half \ud83c", tree.repeat(2001), 7, null])
    assert.equal(remarkOf(refused), null, JSON.stringify(refused));
});
