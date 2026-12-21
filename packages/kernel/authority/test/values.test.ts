// The values authority checks where they enter, in plain Node: handles and the comparison of project names.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHandle } from "../contract.ts";
import { nameKey } from "../src/values.ts";

// canon:n94zrj — As a handle is typed, the field says whether it can be used, and never who holds one
test("a handle is lower-case letters, digits and hyphens, two to forty-one long, beginning with a letter or digit", () => {
  for (const handle of ["ann", "a1", "x-y-z", "0day", "a".repeat(41)])
    assert.deepEqual(parseHandle(handle), { ok: true, value: handle });
  for (const handle of ["", "a", "Ann", "ann_b", "-ann", "an n", "é", "a".repeat(42), 7, null, undefined])
    assert.deepEqual(parseHandle(handle), { ok: false, code: "handle_malformed" });
});

// canon:7xvwe8 — The id admin is reserved for the founder
test("the handle admin is refused to everyone", () => {
  assert.deepEqual(parseHandle("admin"), { ok: false, code: "handle_reserved" });
});

// canon:srj10k — Project names are compared as a member would see them
test("two names a member cannot tell apart compare equal: case, runs of spaces and NFC", () => {
  assert.equal(nameKey("Rent  Survey"), nameKey("rent survey"));
  assert.equal(nameKey(" Café\tRoll "), nameKey("cafe\u0301 roll"));
  assert.notEqual(nameKey("Rent survey"), nameKey("Rent surveys"));
});
